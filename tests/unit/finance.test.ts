import { afterEach, describe, expect, it } from 'bun:test';
import { unstable_doesMiddlewareMatch } from 'next/experimental/testing/server';
import { liveEndpointId } from '@/features/developers/utils';
import { ingestService } from '@/features/ingest/api/service';
import { IngestSource } from '@/features/ingest/api/types';
import { ingestReason } from '@/features/ingest/lib/reason-text';
import { toNotice } from '@/features/notices/api/service';
import { toReconciliation } from '@/features/reconciliation/api/service';
import { toSettlement } from '@/features/settlements/api/mapper';
import { SettlementStatus } from '@/features/settlements/api/types';
import {
  canDelete,
  canRelease,
  centsToCover,
  paymentExcess,
  surplusOf
} from '@/features/settlements/lib/money';
import { settlementErrorText } from '@/features/settlements/lib/error-text';
import { settlementService } from '@/features/settlements/api/service';
import { releaseNote } from '@/features/settlements/lib/release-note';
import { endsMidDay, periodEnd } from '@/features/settlements/lib/period';
import {
  createSettlementSchema,
  paymentSchema,
  toPaymentBody
} from '@/features/settlements/lib/schema';
import { submissionService } from '@/features/statements/api/submission-service';
import { FilePicker } from '@/features/statements/components/file-picker';
import { parseStatementFile } from '@/features/statements/lib/statement-file';
import { toWithdrawalView } from '@/features/withdrawals/api/mapper';
import { ExplorerChain } from '@/features/payout/components/tx-hash-link';
import { explorerOf } from '@/features/settlements/lib/chain';
import { sendErrorLabel } from '@/features/withdrawals/constants';
import { ChainState } from '@/features/withdrawals/types';
import type { AdminWithdrawalRaw } from '@/lib/services/admin.types';
import { financeReadApi } from '@/lib/services/finance.service';
import type { SettlementRaw } from '@/lib/services/finance.types';
import { ApiError } from '@/lib/services/base.service';
import { config as proxyConfig } from '@/proxy';

const realFetch = globalThis.fetch;
afterEach(() => {
  globalThis.fetch = realFetch;
});

function stubFetch(status = 200, body: unknown = { success: true, data: {} }) {
  const calls: { url: string; body: unknown }[] = [];
  globalThis.fetch = (async (url: string, init?: RequestInit) => {
    calls.push({
      url: new URL(url, 'http://x').pathname + new URL(url, 'http://x').search,
      body: init?.body
    });
    return Response.json(body, { status });
  }) as unknown as typeof fetch;
  return calls;
}

const settlement: SettlementRaw = {
  id: 's1',
  tenant_id: 't1',
  tenant_code: 'acme',
  cutoff: '2026-12-21T00:00:00Z',
  status: 'OPEN',
  expected_usd: '1000.004',
  paid_usd: '0',
  carried_usd: '0',
  outstanding_usd: '1000.01',
  trade_count: 3,
  clawback_count: 0,
  note: '',
  created_at: '2026-12-22T03:00:00Z',
  released_at: null,
  payments: null
};

describe('settlement money', () => {
  it('shows the last covered day, not the exclusive cutoff', () => {
    expect(toSettlement(settlement).lastDay).toBe('2026-12-20');
  });

  it('names the time of a settlement that closed inside a day', () => {
    const wholeDay = toSettlement(settlement);
    expect([endsMidDay(wholeDay), periodEnd(wholeDay)]).toEqual([false, '20/12/2026']);
    const midDay = toSettlement({ ...settlement, cutoff: '2026-12-21T09:05:30.123456Z' });
    expect([endsMidDay(midDay), periodEnd(midDay)]).toEqual([true, '21/12/2026 09:05 UTC']);
  });

  it('settles until now when no day is chosen, and refuses a day that has not ended', () => {
    const ok = (cutoffDay: string) =>
      createSettlementSchema.safeParse({ tenantId: 't1', cutoffDay, note: '' }).success;
    expect(ok('')).toBe(true);
    expect(ok('2026-12-20')).toBe(true);
    expect(ok(new Date().toISOString().slice(0, 10))).toBe(false);
    expect(ok('2026-02-31')).toBe(false);
  });

  it('rounds a debt up to the cent so it can be paid in full', () => {
    expect(centsToCover('1000.004')).toBe('1000.01');
    expect(centsToCover('1000.01')).toBe('1000.01');
    expect(centsToCover('0')).toBe('0');
    expect(centsToCover('-3')).toBe('0');
  });

  const payment = (amount: string, acceptedExcess = '') => ({
    amount,
    reference: 'FT1',
    note: '',
    paidDay: '2026-12-01',
    acceptedExcess
  });

  it('accepts more than the outstanding amount only with its exact excess confirmed', () => {
    const pay = (amount: string, acceptedExcess?: string) =>
      paymentSchema('1000.01').safeParse(payment(amount, acceptedExcess)).success;
    expect(pay('1000.01')).toBe(true);
    expect(pay('1000.02')).toBe(false);
    expect(pay('1000.02', '0.01')).toBe(true);
    // Ticked for another amount
    expect(pay('10000.02', '0.01')).toBe(false);
    expect(pay('0')).toBe(false);
    expect(pay('10.001')).toBe(false);
  });

  it('asks the backend for an overpayment only when there is one', () => {
    const allowed = (amount: string, excess?: string) =>
      toPaymentBody(payment(amount, excess), '1000.01').allow_overpaid;
    expect(paymentExcess('1000.01', '1000.004')).toBeUndefined();
    expect(allowed('1000.01')).toBeUndefined();
    expect(allowed('1000.02')).toBeUndefined();
    expect(allowed('1000.02', '0.01')).toBe(true);
    // Lowered after the tick
    expect(allowed('900', '0.01')).toBeUndefined();
  });

  it('counts as credit what was paid beyond the debt, not the cent rounding', () => {
    const s = toSettlement(settlement);
    expect(surplusOf({ ...s, paidUsd: '1000.01' })).toBeUndefined();
    expect(surplusOf({ ...s, expectedUsd: '1000', paidUsd: '1000', carriedUsd: '25.5' })).toBe(
      '25.5'
    );
  });

  it('voids one payment and explains a refusal', async () => {
    const calls = stubFetch(200, { success: true, data: settlement });
    expect((await settlementService.voidPayment('s1', 'p1')).id).toBe('s1');
    expect(calls.map((c) => c.url)).toEqual(['/api/wallet/settlements/s1/payments/p1']);
    const gone = new ApiError({
      statusCode: 404,
      message: 'x',
      error: { code: 'settlement_payment_not_found' }
    });
    expect(settlementErrorText(gone, 'Chưa huỷ được')).toContain('có thể đã được huỷ');
  });

  it('offers a release only when nothing is owed, and a delete only without payments', () => {
    const s = toSettlement(settlement);
    expect(canRelease(s)).toBe(false);
    // Credit from an earlier settlement covers it without any payment
    expect(canRelease({ ...s, carriedUsd: '1000.01', outstandingUsd: '0' })).toBe(true);
    expect(canRelease({ ...s, outstandingUsd: '-2' })).toBe(true);
    expect(canRelease({ ...s, outstandingUsd: '?' })).toBe(false);
    expect(canRelease({ ...s, status: SettlementStatus.RELEASED, outstandingUsd: '0' })).toBe(
      false
    );
    expect(canDelete(s)).toBe(true);
    const payment = { id: 'p', amountUsd: '1', reference: 'r', note: '', paidAt: s.createdAt };
    expect(canDelete({ ...s, payments: [payment] })).toBe(false);
  });
});

describe('settlement release', () => {
  const note = (over: Partial<SettlementRaw>) =>
    releaseNote(toSettlement({ ...settlement, ...over }));

  it('is explained only when members get another amount than the broker owes', () => {
    expect(note({})).toBeUndefined();
    expect(note({ expected_usd: '100', release_usd: '100.000000' })).toBeUndefined();
    const recalled = note({ expected_usd: '80', release_usd: '100', recalled_released_usd: '20' });
    expect(recalled).toContain('chuyển 100.00 USD');
    expect(recalled).toContain('20.00 là tiền thu hồi');
    const old = note({
      status: 'RELEASED',
      expected_usd: '5480',
      release_usd: '800',
      already_available_usd: '4680'
    });
    expect(old).toContain('Đã chuyển 800.00 USD');
    expect(old).toContain('4,680.00 là hoa hồng cũ');
  });
});

describe('refused data', () => {
  it('is retried by the service that refused it', async () => {
    const calls = stubFetch();
    for (const source of Object.values(IngestSource))
      await ingestService.retry({ id: 'f1', source });
    await ingestService.ignore('f1', 'test');
    expect(calls.map((c) => c.url)).toEqual([
      '/api/broker/ingest-failures/f1/retry',
      '/api/broker/ingest-failures/f1/retry',
      '/api/wallet/ingest-failures/f1/retry',
      '/api/wallet/ingest-failures/f1/ignore'
    ]);
  });
});

it('answers a page that no longer exists with the last one', async () => {
  // The only row of page 2 was just handled, so the list ends at page 1
  const asked: string[] = [];
  globalThis.fetch = (async (url: string) => {
    const page = Number(new URL(url, 'http://x').searchParams.get('page'));
    asked.push(String(page));
    return Response.json({
      success: true,
      data: page === 1 ? [{ id: 'a' }] : [],
      pagination: { page, page_size: 50, total_items: 1, total_pages: 1 }
    });
  }) as unknown as typeof fetch;
  const result = await financeReadApi.ingestFailures({ page: 2, page_size: 50 });
  expect(asked).toEqual(['2', '1']);
  expect([result.page, result.items.length]).toEqual([1, 1]);
});

it('explains why a clawback without its trade was refused, in the words wallet-svc uses', () => {
  expect(ingestReason('original trade not received').text).toBe(
    'Không tìm thấy lệnh gốc của khoản thu hồi này'
  );
});

it('drops a deleted endpoint from the delivery filter', () => {
  expect(liveEndpointId([{ id: 'a' }, { id: 'b' }], 'a')).toBe('a');
  expect(liveEndpointId([{ id: 'b' }], 'a')).toBeUndefined();
});

it('explains a known reason and shows any other as it came', () => {
  expect(ingestReason('still refused: original trade for clawback not found')).toEqual({
    text: 'Không tìm thấy lệnh gốc của khoản thu hồi này',
    detail: 'original trade for clawback not found'
  });
  expect(ingestReason('currency must be USD or USC').text).toBe('currency must be USD or USC');
});

describe('statement submissions', () => {
  const text = `{"schema_version": "1.0", "statement_date": "2026-12-20", "trades": [{}, {}],
    "clawbacks": [], "totals": {"rebate_total_usd": "12.50", "clawback_total_usd": 0}}`;

  it('sends the file unchanged, with its name', async () => {
    const calls = stubFetch();
    await submissionService.submit('acme', 'a b.json', text);
    expect(calls).toEqual([{ url: '/api/broker/acme/submissions?file_name=a+b.json', body: text }]);
  });

  it('do not pass the proxy, which would cut a big file', () => {
    const matches = (url: string) =>
      unstable_doesMiddlewareMatch({ config: proxyConfig, nextConfig: {}, url });
    expect(matches('/api/broker/acme/submissions?file_name=a.json')).toBe(false);
    expect(matches('/statements')).toBe(true);
    expect(matches('/')).toBe(true);
  });

  it('can be picked again under the same name after a fix', () => {
    const picked: unknown[] = [];
    const picker = FilePicker({ label: 'f', accept: '.json', onPick: (file) => picked.push(file) });
    const input = picker.props.children[1].props.children[0];
    const target = { files: [new File(['{}'], 'a.json')], value: 'C:\\fakepath\\a.json' };
    input.props.onChange({ target });
    // An input that keeps its value reports no change for the same name
    expect(target.value).toBe('');
    expect(picked).toEqual(target.files);
  });

  it('reads the day and totals, and refuses anything else', () => {
    expect(parseStatementFile(text)).toMatchObject({
      date: '2026-12-20',
      tradeCount: 2,
      clawbackCount: 0,
      rebateUsd: '12.50',
      clawbackUsd: '0'
    });
    expect(parseStatementFile('account,ticket')).toBeNull();
    expect(parseStatementFile('null')).toBeNull();
    expect(parseStatementFile(text.replace('2026-12-20', '2026-02-31'))).toBeNull();
  });

  it('are empty for a broker without a connection, but a failure stays a failure', async () => {
    const answer = (status: number) =>
      stubFetch(status, { success: false, error: { message: 'x', status } });
    answer(404);
    expect(await submissionService.list('acme', 't1')).toEqual([]);
    answer(403);
    expect(submissionService.list('acme', 't1')).rejects.toThrow();
  });
});

it('links a notice only to a page of this site', () => {
  const href = (text: string) =>
    toNotice({
      key: 'k',
      level: 'warn',
      tenant_id: null,
      tenant_code: null,
      title: '',
      detail: '',
      href: text
    }).href;
  expect(href('/statements')).toBe('/statements');
  expect(href('//evil.example')).toBeUndefined();
  expect(href('/\\evil.example')).toBeUndefined();
  expect(href('javascript:alert(1)')).toBeUndefined();
});

it('counts every difference although the lists are capped', () => {
  const side = { trades: 1, clawbacks: 0, rebate_usd: '1', clawback_usd: '0' };
  const row = toReconciliation({
    tenant_id: 't1',
    tenant_code: 'acme',
    date: '2026-12-20',
    statement_status: 'PARTIAL',
    statement: side,
    recorded: side,
    missing: [{ kind: 'TRADE', ref: '1', amount_usd: '1' }],
    mismatched: null,
    not_in_statement: [{ kind: 'TRADE', ref: '2', amount_usd: '2' }],
    counts: { missing: 140, mismatched: 0, not_in_statement: 1 },
    ok: false
  });
  expect(row.differenceCount).toBe(141);
  expect(row.differences).toEqual([
    { type: 'MISSING', kind: 'TRADE', ref: '1', statementUsd: '1' } as never,
    { type: 'EXTRA', kind: 'TRADE', ref: '2', recordedUsd: '2' } as never
  ]);
});

it('shows a queued payout only while the withdrawal still waits', () => {
  const raw = (status: string) =>
    ({
      id: 'w1',
      tenant_id: 't1',
      tenant_code: 'acme',
      tenant_user_id: 'u1',
      user_name: 'An',
      user_email: '',
      role: 'F1',
      amount: '10',
      fee: '0',
      receive_amount: '10',
      network: 'BSC',
      wallet_address: '0x1',
      status,
      requested_at: '2026-12-20T00:00:00Z',
      payout: {
        status: 'QUEUED',
        queue_reason: 'VAULT_FUNDS',
        next_attempt_at: '2026-12-20T00:05:00Z'
      }
    }) as unknown as AdminWithdrawalRaw;
  const { chain } = toWithdrawalView(raw('PENDING'), new Map());
  expect(chain.state).toBe(ChainState.QUEUED);
  expect(chain.queueReason).toBe('VAULT_FUNDS');
  expect(toWithdrawalView(raw('FAILED'), new Map()).chain.state).toBe(ChainState.FAILED);
});

it('says when the node refused a transfer, and links to the chain it was signed for', () => {
  const view = (status: string, payout: object) =>
    toWithdrawalView(
      {
        id: 'w1',
        tenant_id: 't1',
        tenant_code: 'acme',
        tenant_user_id: 'u1',
        user_name: 'An',
        role: 'F0',
        amount: '10',
        fee: '0',
        receive_amount: '10',
        status,
        tx_hash: '0xab',
        requested_at: '2026-12-20T00:00:00Z',
        payout: { status, tx_hash: '0xab', ...payout }
      } as unknown as AdminWithdrawalRaw,
      new Map()
    ).chain;
  const refused = view('BROADCAST', { chain_id: 97, send_error: 'NO_GAS' });
  expect(refused.state).toBe(ChainState.REFUSED);
  expect(sendErrorLabel(refused.sendError ?? '')).toContain('BNB');
  expect(explorerOf(refused.chainId)).toBe(ExplorerChain.BSC_TESTNET);
  // No answer is not a refusal, and another node may have taken it after all
  expect(view('BROADCAST', { send_error: 'UNKNOWN' }).state).toBe(ChainState.PENDING);
  expect(view('CONFIRMED', { send_error: 'UNKNOWN' }).state).toBe(ChainState.CONFIRMED);
  // An older backend sends neither field: no guess about the chain, no link
  const old = view('BROADCAST', {});
  expect(old.state).toBe(ChainState.PENDING);
  expect(explorerOf(old.chainId)).toBeUndefined();
});
