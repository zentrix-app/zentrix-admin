import { afterEach, describe, expect, it } from 'bun:test';
import { renderToStaticMarkup } from 'react-dom/server';
import { BROKER_DATA_TABS, isActiveItem, NavCountKey } from '@/config/admin-nav-config';
import { flagImpact } from '@/features/flags/constants';
import { itemCount, type NavCount } from '@/features/navigation/use-nav-counts';
import { referenceHref } from '@/features/support/constants';
import { toTrade, tradeService } from '@/features/trades/api/service';
import { TradeStatus, TradeType } from '@/features/trades/api/types';
import { TradeShares } from '@/features/trades/components/trade-shares';
import { splitGapNote, TradeState, tradeState } from '@/features/trades/lib/trade-state';
import type { AdminTradeRaw, AdminTradeShareRaw } from '@/lib/services/admin.types';

const realFetch = globalThis.fetch;
afterEach(() => {
  globalThis.fetch = realFetch;
});

const share = (role: string, amount: string, rest: Partial<AdminTradeShareRaw> = {}) => ({
  tenant_user_id: role,
  name: `Người ${role}`,
  role,
  r1: '70',
  r2: '40',
  amount_usd: amount,
  recalled_usd: '0',
  held: true,
  ...rest
});

// 1,000 USD at R1 70% and R2 40%, as in user-spec 4.1
const SPLIT = [share('F0', '300'), share('F1', '420'), share('F2', '280')];

const raw: AdminTradeRaw = {
  id: 't1',
  tenant_id: 'x1',
  tenant_code: 'acme',
  ticket: '900123',
  type: 'TRADE',
  symbol: 'XAUUSD',
  lots: '125',
  close_time: '2026-12-20T18:30:00Z',
  rebate_amount: '1000',
  rebate_currency: 'USD',
  rebate_usd: '1000',
  status: 'PROCESSED',
  received_at: '2026-12-20T18:31:00Z',
  account_number: '51200001',
  user_name: 'An',
  role: 'F2',
  f1_name: 'Lan',
  shares: SPLIT
};

const trade = (rest: Partial<AdminTradeRaw> = {}) => toTrade({ ...raw, ...rest });

describe('where the commission of a trade is', () => {
  const cases: [string, Partial<AdminTradeRaw>, TradeState][] = [
    ['waits for a place in the tree', { status: 'PENDING', shares: [] }, TradeState.WAITING],
    ['waits for the settlement', {}, TradeState.HELD],
    [
      'reached the wallets',
      { shares: SPLIT.map((s) => ({ ...s, held: false })) },
      TradeState.RELEASED
    ],
    [
      'was recalled in part, the rest still waits',
      { shares: SPLIT.map((s) => ({ ...s, recalled_usd: '1' })) },
      TradeState.HELD
    ],
    [
      'was recalled whole, whatever the number of decimals',
      { shares: SPLIT.map((s) => ({ ...s, recalled_usd: `${s.amount_usd}.00` })) },
      TradeState.RECALLED
    ],
    ['is a clawback', { type: 'CLAWBACK', shares: [share('F0', '-3')] }, TradeState.DEDUCTED],
    ['had no rebate', { rebate_usd: '0', shares: [] }, TradeState.UNPAID],
    ['is unknown to an older backend', { shares: undefined }, TradeState.RECORDED]
  ];
  for (const [name, rest, state] of cases) {
    it(name, () => expect(tradeState(trade(rest))).toBe(state));
  }
});

describe('why somebody got nothing', () => {
  const onlyF0 = (rest: Partial<AdminTradeShareRaw>) => [share('F0', '1000', rest)];

  it('says nothing when everyone in the branch was paid', () => {
    expect(splitGapNote(trade())).toBeUndefined();
  });

  it('tells a missing deal from a deal of 0% and from no agent', () => {
    expect(splitGapNote(trade({ shares: onlyF0({ r1: null, r2: null }) }))).toContain(
      'chưa đặt R1 cho Lan'
    );
    expect(splitGapNote(trade({ shares: onlyF0({ r1: '0', r2: null }) }))).toContain('là 0%');
    expect(
      splitGapNote(trade({ f1_name: null, shares: onlyF0({ r1: null, r2: null }) }))
    ).toContain('không thuộc nhánh');
  });

  it('explains a trader without a part, but not an agent trading for himself', () => {
    const shares = [share('F0', '300', { r2: null }), share('F1', '700', { r2: null })];
    expect(splitGapNote(trade({ shares }))).toContain('chưa đặt R2');
    expect(splitGapNote(trade({ shares, role: 'F1' }))).toBeUndefined();
  });
});

it('shows each part after recalls, with what was taken', () => {
  const shares = [share('F1', '420', { recalled_usd: '84' })];
  const html = renderToStaticMarkup(<TradeShares trade={trade({ shares })} />);
  for (const text of ['F1 · Người F1', '336.00', 'đã trừ thu hồi 84.00 từ 420.00'])
    expect(html).toContain(text);
});

it('asks the backend for both picked days and leaves empty filters out', async () => {
  const urls: string[] = [];
  globalThis.fetch = (async (url: string) => {
    urls.push(decodeURIComponent(new URL(url, 'http://x').search));
    return Response.json({ success: true, data: [], pagination: {} });
  }) as unknown as typeof fetch;
  await tradeService.list(
    {
      search: ' 900123 ',
      type: TradeType.TRADE,
      status: TradeStatus.PENDING,
      fromDay: '2026-12-01',
      toDay: '2026-12-31'
    },
    'x1',
    1,
    20
  );
  await tradeService.list({ search: '  ' }, undefined, 1, 20);
  expect(urls).toEqual([
    '?tenant_id=x1&search=900123&type=TRADE&status=PENDING&from=2026-12-01&to=2027-01-01&page=1&page_size=20',
    '?page=1&page_size=20'
  ]);
});

it('opens the withdrawal or the trade a ticket refers to', () => {
  const id = '3f2b8c1e-5a4d-4e6f-8a9b-0c1d2e3f4a5b';
  expect(referenceHref(id)).toBe(`/withdrawals?withdrawal=${id}`);
  expect(referenceHref('XM #77&1')).toBe('/trades?q=XM+%2377%261');
});

it('warns that requiring KYC blocks withdrawals at once', () => {
  expect(flagImpact('kyc_required', true)).toContain('Chặn rút tiền ngay');
});

describe('broker data entry', () => {
  const entry = { title: '', url: '/statements', icon: 'page' as const, tabs: BROKER_DATA_TABS };
  const counts = (statements: NavCount, failures: NavCount) =>
    ({
      [NavCountKey.STATEMENTS]: statements,
      [NavCountKey.INGEST_FAILURES]: failures
    }) as Record<NavCountKey, NavCount>;

  it('stays selected on each of its pages', () => {
    for (const path of ['/statements', '/reconciliation', '/ingest-failures'])
      expect(isActiveItem(path, entry)).toBe(true);
    expect(isActiveItem('/settlements', entry)).toBe(false);
  });

  it('adds up the work of its pages and never hides a failed count', () => {
    expect(itemCount(entry, counts(2, 3))).toBe(5);
    expect(itemCount(entry, counts(2, null))).toBeNull();
    expect(itemCount(entry, counts(2, undefined))).toBeUndefined();
  });
});
