import { afterEach, describe, expect, it } from 'bun:test';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderToStaticMarkup } from 'react-dom/server';
import { routeCapability, visibleNavGroups } from '@/config/admin-nav-config';
import { toFeeRates, toPlatformWallet } from '@/features/platform-fee/api/mapper';
import { platformFeeService } from '@/features/platform-fee/api/service';
import { DEFAULT_SYMBOL } from '@/features/platform-fee/api/types';
import { FeeRatesCard } from '@/features/platform-fee/components/fee-rates-card';
import { PlatformWalletSummary } from '@/features/platform-fee/components/platform-wallet-summary';
import { platformFeeErrorText } from '@/features/platform-fee/lib/error-text';
import {
  averagePerLot,
  effectiveRate,
  feeRows,
  rateAfterRemoval,
  RateSource,
  rateText,
  symbolsEatenUp
} from '@/features/platform-fee/lib/rates';
import {
  feeRateSchema,
  localMinute,
  toFeeBody,
  toTransferBody,
  transferSchema
} from '@/features/platform-fee/lib/schema';
import { toSettlement } from '@/features/settlements/api/mapper';
import { ReleaseSummary } from '@/features/settlements/components/release-summary';
import { SettlementDetail } from '@/features/settlements/components/settlement-detail';
import { releaseNote } from '@/features/settlements/lib/release-note';
import { AdminRole } from '@/features/team/api/types';
import { auditActionLabel } from '@/features/team/audit-labels';
import { Capability, roleCan } from '@/features/team/capabilities';
import { TenantTab } from '@/features/tenants/routes';
import { TAB_CAPABILITY } from '@/features/tenants/tab-access';
import { toTrade } from '@/features/trades/api/service';
import { TradeDetail } from '@/features/trades/components/trade-detail';
import { TradeState, tradeState } from '@/features/trades/lib/trade-state';
import type { AdminTradeRaw } from '@/lib/services/admin.types';
import { ApiError } from '@/lib/services/base.service';
import type { SettlementRaw } from '@/lib/services/finance.types';
import type { PlatformFeeRateRaw } from '@/lib/services/platform-fee.service';

const realFetch = globalThis.fetch;
afterEach(() => {
  globalThis.fetch = realFetch;
});

const rate = (symbol: string, usd: string, to: string | null = null): PlatformFeeRateRaw => ({
  id: `${symbol}-${usd}`,
  symbol,
  usd_per_lot: usd,
  effective_from: '2026-12-20T03:00:00Z',
  effective_to: to,
  created_by: 'admin@zentrix.test'
});

const fees = toFeeRates({
  rates: [
    rate('*', '1'),
    rate('BTCUSD', '0'),
    rate('NZDUSD', '3'),
    rate('XAUUSD', '2', '2026-12-25T00:00:00Z')
  ],
  symbols: [
    { symbol: 'XAUUSD', lots: '125', rebate_usd: '1000' },
    { symbol: 'EURUSD', lots: '3', rebate_usd: '2' },
    { symbol: 'BTCUSD', lots: '0', rebate_usd: '0' }
  ]
});

describe('the fee table', () => {
  it('has the default first, then traded symbols by lots, then the other rates', () => {
    expect(feeRows(fees).map((r) => [r.symbol, r.source, r.usdPerLot])).toEqual([
      ['*', RateSource.OWN, '1'],
      ['XAUUSD', RateSource.DEFAULT, '1'],
      ['EURUSD', RateSource.DEFAULT, '1'],
      ['BTCUSD', RateSource.OWN, '0'],
      ['NZDUSD', RateSource.OWN, '3']
    ]);
    expect(fees.history.map((r) => r.symbol)).toEqual(['XAUUSD']);
  });

  it('tells a free symbol from one without a rate', () => {
    expect(rateText(effectiveRate(fees.current, 'BTCUSD'))).toBe('0.00 USD/lot (miễn phí)');
    expect(rateText(rateAfterRemoval(fees.current, 'BTCUSD'))).toBe('1.00 USD/lot (mức mặc định)');
    expect(rateText(rateAfterRemoval(fees.current, DEFAULT_SYMBOL))).toBe('Không thu phí');
    const html = renderToStaticMarkup(
      <FeeRatesCard
        rates={toFeeRates({ rates: [], symbols: [] })}
        onSet={() => {}}
        onRemove={() => {}}
      />
    );
    for (const text of ['Mặc định', 'Chưa có phí']) expect(html).toContain(text);
    expect(html).not.toContain('Bỏ mức phí');
  });

  it('warns about symbols whose average pay the rate eats up', () => {
    expect(fees.traded.map(averagePerLot)).toEqual(['8', '0.666666', undefined]);
    expect(symbolsEatenUp(fees, 'XAUUSD', '7.999999')).toEqual([]);
    expect(symbolsEatenUp(fees, 'XAUUSD', '8')).toEqual(['XAUUSD']);
    expect(symbolsEatenUp(fees, DEFAULT_SYMBOL, '1')).toEqual(['EURUSD']);
    expect(symbolsEatenUp(fees, 'EURUSD', '0')).toEqual([]);
  });

  it('takes 0 to 1000 with 6 decimals, and nothing that changes nothing', () => {
    const valid = (symbol: string, value: string, fixed?: string) =>
      feeRateSchema(fees.current, fixed).safeParse({ symbol, rate: value }).success;
    for (const ok of ['0', '1.5', '1000', '1000.000000', '0.000001'])
      expect(valid('EURUSD', ok)).toBe(true);
    for (const bad of ['', '-1', '1,5', '1000.000001', '1e3', '0.0000001'])
      expect(valid('EURUSD', bad)).toBe(false);
    expect(valid('nzdusd', '3.00')).toBe(false);
    for (const bad of ['', 'XAU USD', 'X'.repeat(21), '*']) expect(valid(bad, '2')).toBe(false);
    expect(valid('*', '2', '*')).toBe(true);
    expect(toFeeBody({ symbol: ' xauusdm ', rate: '01.50' })).toEqual({
      symbol: 'XAUUSDM',
      usd_per_lot: '1.5'
    });
  });
});

describe('a recorded transfer', () => {
  const TREASURY = `0x${'aB'.repeat(20)}`;
  const value = {
    amount: '100.5',
    toAddress: ` 0x${'1'.repeat(40)} `,
    txHash: `0x${'c'.repeat(64)}`,
    at: '2027-01-01T09:30',
    note: ' '
  };
  const valid = (rest: Partial<typeof value>, balance = '100.5') =>
    transferSchema(balance, TREASURY).safeParse({ ...value, ...rest }).success;

  it('never goes above the balance, to the last decimal', () => {
    expect(valid({})).toBe(true);
    expect(valid({ amount: '100.500001' })).toBe(false);
    expect(valid({ amount: '0' })).toBe(false);
    expect(valid({ amount: '1' }, '-5')).toBe(false);
  });

  it('needs a full hash, a wallet that is not the treasury and a past time', () => {
    expect(valid({ txHash: `0x${'c'.repeat(63)}` })).toBe(false);
    expect(valid({ toAddress: TREASURY.toLowerCase() })).toBe(false);
    expect(valid({ at: '' })).toBe(false);
    expect(valid({ at: localMinute() })).toBe(true);
    expect(valid({ at: localMinute(new Date(Date.now() + 120_000)) })).toBe(false);
  });

  it('sends the Vietnam time as an instant', () => {
    expect(toTransferBody(value)).toEqual({
      amount: '100.5',
      to_address: `0x${'1'.repeat(40)}`,
      tx_hash: value.txHash,
      transferred_at: '2027-01-01T09:30:00+07:00',
      note: undefined
    });
    expect(localMinute(new Date('2026-12-31T17:05:00Z'))).toBe('2027-01-01T00:05');
  });
});

it('calls the contract routes', async () => {
  const calls: string[] = [];
  globalThis.fetch = (async (url: string, init?: RequestInit) => {
    calls.push(
      `${init?.method} ${new URL(url, 'http://x').pathname}${new URL(url, 'http://x').search} ${init?.body ?? ''}`.trim()
    );
    return Response.json({ success: true, data: null });
  }) as unknown as typeof fetch;
  await platformFeeService.setRate('t1', { symbol: '*', usd_per_lot: '1' });
  await platformFeeService.removeRate('t1', 'XAU#1');
  await platformFeeService.voidTransfer('p1', 'sai');
  await platformFeeService.ledger({ page: 1, limit: 20, tenant_id: 't1', type: 'FEE' });
  expect(calls).toEqual([
    'PUT /api/wallet/platform-fees/t1 {"symbol":"*","usd_per_lot":"1"}',
    'DELETE /api/wallet/platform-fees/t1?symbol=XAU%231',
    'POST /api/wallet/platform-transfers/p1/void {"reason":"sai"}',
    'GET /api/admin/platform-wallet/ledger?page=1&limit=20&tenant_id=t1&type=FEE'
  ]);
});

it('explains a negative balance only when it is negative', () => {
  const summary = (balance: string) =>
    renderToStaticMarkup(
      <PlatformWalletSummary
        wallet={toPlatformWallet({
          balance_usd: balance,
          held_usd: '1',
          earned_usd: '2',
          transferred_usd: '3',
          tenants: null
        })}
      />
    );
  expect(summary('-0.000001')).toContain('Ví âm vì sàn thu hồi');
  expect(summary('-0.000001')).toContain('−0.000001');
  expect(summary('0')).not.toContain('Ví âm');
});

it('names the refusals and the audit actions', () => {
  const refusal = (code: string) =>
    platformFeeErrorText(new ApiError({ statusCode: 409, message: 'x', error: { code } }), 'Lỗi');
  expect(refusal('platform_balance_too_low')).toContain('lớn hơn số dư');
  expect(refusal('duplicate_tx_hash')).toContain('đã được ghi');
  expect(refusal('platform_transfer_voided')).toContain('đã được huỷ');
  for (const action of [
    'platform_fee.set',
    'platform_fee.end',
    'platform_fee.release',
    'platform_transfer.record',
    'platform_transfer.void'
  ])
    expect(auditActionLabel(action)).not.toBe(action);
});

it('is for super admins only', () => {
  const urls = (role: AdminRole) =>
    visibleNavGroups((c) => roleCan(role, c)).flatMap((g) => g.items.map((i) => i.url as string));
  expect(urls(AdminRole.SUPER_ADMIN)).toContain('/platform-wallet');
  for (const role of [AdminRole.OPERATOR, AdminRole.TENANT]) {
    expect(urls(role)).not.toContain('/platform-wallet');
    expect(roleCan(role, Capability.MANAGE_PLATFORM_FEE)).toBe(false);
  }
  expect(routeCapability('/platform-wallet')).toBe(Capability.MANAGE_PLATFORM_FEE);
  expect(TAB_CAPABILITY[TenantTab.FEES]).toBe(Capability.MANAGE_PLATFORM_FEE);
});

// user-spec 4.7: 1,000 from the broker, 125 for Zentrix, 875 for the members
const settlement: SettlementRaw = {
  id: 's1',
  tenant_id: 't1',
  tenant_code: 'acme',
  cutoff: '2026-12-21T00:00:00Z',
  status: 'OPEN',
  expected_usd: '1000',
  platform_fee_usd: '125',
  shares: { f0_usd: '262.5', f1_usd: '367.5', f2_usd: '245' },
  release_usd: '875',
  already_available_usd: '0',
  recalled_released_usd: '0',
  paid_usd: '1000',
  carried_usd: '0',
  outstanding_usd: '0',
  trade_count: 1,
  clawback_count: 0,
  note: '',
  created_at: '2026-12-21T03:00:00Z',
  released_at: null,
  payments: null
};

describe('the fee of a settlement', () => {
  const screens = (raw: SettlementRaw) =>
    [
      <ReleaseSummary key='r' settlement={toSettlement(raw)} />,
      <SettlementDetail
        key='d'
        settlement={toSettlement(raw)}
        tenantName='Acme'
        canManage={false}
      />
    ].map((node) =>
      renderToStaticMarkup(
        <QueryClientProvider client={new QueryClient()}>{node}</QueryClientProvider>
      )
    );

  it('shows with the rest for the members', () => {
    for (const html of screens(settlement))
      for (const text of ['Phí Zentrix', '125.00', 'Còn lại chia cho thành viên', '875.00 USD'])
        expect(html).toContain(text);
  });

  it('is not hinted at without the field', () => {
    for (const html of screens({ ...settlement, platform_fee_usd: undefined })) {
      expect(html).not.toContain('Zentrix');
      expect(html).not.toContain('khác số đã chia');
    }
  });

  it('can be negative when it nets a recall of a released trade', () => {
    const raw = { ...settlement, expected_usd: '-200', platform_fee_usd: '-25' };
    for (const html of screens({
      ...raw,
      shares: { f0_usd: '-52.5', f1_usd: '-73.5', f2_usd: '-49' },
      release_usd: '0',
      recalled_released_usd: '175'
    }))
      for (const text of ['đã trừ phí hoàn', '−25.00', '−175.00', 'từ lúc sàn thu hồi'])
        expect(html).toContain(text);
  });

  it('still explains money that was available before', () => {
    const older = { ...settlement, release_usd: '865', already_available_usd: '10' };
    expect(releaseNote(toSettlement(settlement))).toBeUndefined();
    expect(releaseNote(toSettlement(older))).toContain('10.00 là hoa hồng cũ');
  });
});

describe('the fee of a trade', () => {
  const trade: AdminTradeRaw = {
    id: 'x1',
    tenant_id: 't1',
    tenant_code: 'acme',
    ticket: '900123',
    type: 'TRADE',
    symbol: 'XAUUSD',
    lots: '125',
    close_time: '2026-12-20T18:30:00Z',
    rebate_amount: '1000',
    rebate_currency: 'USD',
    rebate_usd: '1000',
    platform_fee_usd: '125',
    status: 'PROCESSED',
    received_at: '2026-12-20T18:31:00Z',
    account_number: '51200001',
    user_name: 'An',
    role: 'F2',
    f1_name: 'Lan',
    shares: []
  };
  const html = (rest: Partial<AdminTradeRaw> = {}) =>
    renderToStaticMarkup(<TradeDetail trade={toTrade({ ...trade, ...rest })} tenantName='Acme' />);

  it('shows with the rest, and as a return on a clawback', () => {
    for (const text of ['Phí Zentrix', '125.00', '875.00']) expect(html()).toContain(text);
    const recall = html({ type: 'CLAWBACK', rebate_usd: '-200', platform_fee_usd: '-25' });
    for (const text of ['Zentrix hoàn phí', '−25.00', '−175.00']) expect(recall).toContain(text);
  });

  it('waits with the split and stays out of other roles’ sight', () => {
    expect(html({ status: 'PENDING', platform_fee_usd: '0' })).not.toContain('Phí Zentrix');
    expect(html({ platform_fee_usd: undefined })).not.toContain('Phí Zentrix');
  });

  it('may take the whole rebate, which only a super admin is told', () => {
    const state = (fee?: string) => tradeState(toTrade({ ...trade, platform_fee_usd: fee }));
    expect(state('1000')).toBe(TradeState.FEE_ONLY);
    expect(state()).toBe(TradeState.RECORDED);
  });
});
