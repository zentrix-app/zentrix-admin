import { describe, expect, it } from 'bun:test';
import * as React from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AppRouterContext } from 'next/dist/shared/lib/app-router-context.shared-runtime';
import {
  PathnameContext,
  SearchParamsContext
} from 'next/dist/shared/lib/hooks-client-context.shared-runtime';
import { renderToStaticMarkup } from 'react-dom/server';
import { hasComparison } from '@/features/agents/utils';
import type { AgentDto } from '@/features/agents/api/types';
import { Dim, Kpi, WdSize } from '@/features/analytics/api/types';
import { MetricsRange } from '@/features/analytics/lib/range';
import { parseOverview } from '@/features/analytics/lib/url-state';
import { SAVED_VIEWS, SavedViewId, savedViewHref } from '@/features/analytics/saved-views';
import { OperationsSection } from '@/features/dashboard/components/operations-section';
import { SavedViewLinks } from '@/features/dashboard/components/saved-view-links';
import { noticeKeys } from '@/features/notices/api/queries';
import { NoticeLevel, VAULT_NOTICE_KEY, type NoticeDto } from '@/features/notices/api/types';
import { useAttention } from '@/features/notices/use-attention';
import { settlementKeys } from '@/features/settlements/api/queries';
import { toSettlement } from '@/features/settlements/api/mapper';
import type { SolvencyDto } from '@/features/settlements/api/types';
import { SettlementDetail } from '@/features/settlements/components/settlement-detail';
import { AdminRole } from '@/features/team/api/types';
import { CURRENT_ADMIN_KEY } from '@/features/team/hooks/use-current-admin';
import { tenantKeys } from '@/features/tenants/api/queries';
import { TenantScopeProvider } from '@/features/tenants/tenant-scope';
import { WithdrawalStatus } from '@/features/wallet/api/types';
import { walletKeys } from '@/features/wallet/api/queries';
import { WithdrawalsView } from '@/features/withdrawals/components/withdrawals-view';
import type { AdminWithdrawalRaw } from '@/lib/services/admin.types';
import type { SettlementRaw } from '@/lib/services/finance.types';

type Loaded = [readonly unknown[], unknown];

const SUPER_ADMIN: Loaded = [
  CURRENT_ADMIN_KEY,
  { id: 'a', role: AdminRole.SUPER_ADMIN, allTenants: true, tenantIds: [] }
];
const TENANT: Loaded = [
  tenantKeys.list(),
  [{ id: 't1', code: 'sim', name: 'Sim Broker', initial: 'S', markTone: 1 }]
];

function render(node: React.ReactNode, loaded: Loaded[], search = ''): string {
  const client = new QueryClient({ defaultOptions: { queries: { staleTime: Infinity } } });
  for (const [key, data] of [SUPER_ADMIN, TENANT, ...loaded]) client.setQueryData(key, data);
  return renderToStaticMarkup(
    <AppRouterContext.Provider value={{} as React.ContextType<typeof AppRouterContext>}>
      <PathnameContext.Provider value='/'>
        <SearchParamsContext.Provider value={new URLSearchParams(search)}>
          <QueryClientProvider client={client}>
            <TenantScopeProvider>{node}</TenantScopeProvider>
          </QueryClientProvider>
        </SearchParamsContext.Provider>
      </PathnameContext.Provider>
    </AppRouterContext.Provider>
  );
}

describe('the withdrawal page', () => {
  const row = (id: string, status: WithdrawalStatus, amount = '150') =>
    ({
      id,
      tenant_id: 't1',
      tenant_code: 'sim',
      tenant_user_id: 'u1',
      user_name: 'Trần Lan',
      user_email: 'lan@example.test',
      role: 'F1',
      amount,
      fee: '0',
      receive_amount: amount,
      network: 'BEP20',
      wallet_address: '0xabc',
      status,
      requested_at: '2026-12-22T00:00:00Z',
      payout: null
    }) as unknown as AdminWithdrawalRaw;
  const paid = row('wd-1', WithdrawalStatus.CONFIRMED, '40');
  const approval = row('wd-2', WithdrawalStatus.PENDING_APPROVAL);
  const review = row('wd-3', WithdrawalStatus.NEEDS_REVIEW, '1200.5');

  const open = (items: AdminWithdrawalRaw[], search?: string) =>
    render(
      <WithdrawalsView />,
      [[walletKeys.withdrawals(), { items, total: items.length }]],
      search
    );
  const activeTab = (html: string) =>
    /aria-pressed="true"[^>]*>(?:<span[^>]*>)+([^<]+)/.exec(html)?.[1];

  it.each([
    ['nothing waits', [paid], 'Tất cả'],
    ['only an approval waits', [paid, approval], 'Chờ duyệt'],
    ['only a review waits', [paid, review], 'Cần xem xét'],
    ['both queues have work', [paid, approval, review], 'Cần xem xét']
  ])('opens on the right tab when %s', (_, items, label) => {
    expect(activeTab(open(items))).toBe(label);
  });

  it('follows a link before the queues', () => {
    const items = [paid, approval, review];
    expect(activeTab(open(items, 'tab=success'))).toBe('Thành công');
    expect(activeTab(open(items, 'withdrawal=wd-1'))).toBe('Thành công');
    expect(activeTab(open(items, 'withdrawal=wd-1&tab=all'))).toBe('Tất cả');
    expect(activeTab(open(items, 'tab=nonsense'))).toBe('Cần xem xét');
  });

  it('shows the detail only for a chosen withdrawal, and the sum of a queue on its tab', () => {
    const html = open([paid, review]);
    expect(html).not.toContain('Chi tiết WD-3');
    expect(html).toContain('1,200.50</span></span></button>');
    expect(open([paid, review], 'withdrawal=wd-3')).toContain('Chi tiết WD-3');
  });
});

describe('a vault that cannot pay everybody', () => {
  const notice: NoticeDto = {
    key: VAULT_NOTICE_KEY,
    level: NoticeLevel.CRITICAL,
    title: 'Vault không đủ tiền trả thành viên',
    detail: ''
  };
  const short: SolvencyDto = {
    vaultUsdt: '9555',
    payableUsd: '24533.5',
    heldUsd: '0',
    owedByBrokersUsd: '0',
    covered: false
  };
  const notices: Loaded = [noticeKeys.all, [notice]];
  const overview = (solvency?: SolvencyDto) =>
    render(
      <OperationsSection />,
      solvency ? [notices, [settlementKeys.solvency(), solvency]] : [notices]
    );

  it('is told once on the overview, on the vault tile', () => {
    const html = overview(short);
    expect(html.match(/14,978\.50/g)).toHaveLength(1);
    expect(html).not.toContain(notice.title);
  });

  it('keeps its warning while the tile cannot name the shortage', () => {
    expect(overview()).toContain(notice.title);
    expect(overview({ ...short, vaultUsdt: undefined })).toContain(notice.title);
  });

  it('stays in the bell', () => {
    // The same call the bell makes; its list only renders once opened
    const Bell = () => useAttention().notices.map((n) => n.title);
    const solvency: Loaded = [settlementKeys.solvency(), short];
    expect(render(<Bell />, [notices, solvency])).toContain(notice.title);
  });
});

describe('preset views of the overview', () => {
  it('are all linked from the filter', () => {
    const html = render(<SavedViewLinks current={SavedViewId.ALL} onNavigate={() => {}} />, []);
    for (const view of SAVED_VIEWS) expect(html).toContain(`href="${savedViewHref(view.id)}"`);
  });

  it('still open from an old link', () => {
    const { state } = parseOverview(new URLSearchParams('view=large-withdrawals'));
    expect(state).toMatchObject({
      kpi: Kpi.WITHDRAWALS,
      range: { range: MetricsRange.DAYS_7 },
      filters: { [Dim.WD_SIZE]: [WdSize.LARGE] }
    });
  });
});

describe('a settlement', () => {
  const raw: SettlementRaw = {
    id: 's1',
    tenant_id: 't1',
    tenant_code: 'sim',
    cutoff: '2026-12-21T00:00:00Z',
    status: 'OPEN',
    expected_usd: '1000',
    paid_usd: '0',
    carried_usd: '0',
    outstanding_usd: '1000',
    trade_count: 19,
    clawback_count: 4,
    note: '',
    created_at: '2026-12-22T03:00:00Z',
    released_at: null,
    payments: null
  };
  const text = (over: Partial<SettlementRaw> = {}) =>
    render(
      <SettlementDetail
        settlement={toSettlement({ ...raw, ...over })}
        tenantName='Sim'
        canManage
      />,
      []
    ).replace(/<[^>]+>/g, ' ');

  it('leads with what the broker still owes, then with the whole amount once released', () => {
    expect(text({ paid_usd: '250', outstanding_usd: '750' })).toMatch(/750\.00\s+USD\s+Còn thiếu/);
    const released = text({ status: 'RELEASED', paid_usd: '1000', outstanding_usd: '0' });
    expect(released).toMatch(/1,000\.00\s+USD\s+Tổng phải trả/);
    expect(released).not.toContain('Còn thiếu');
  });

  it('leaves out amounts that are zero', () => {
    expect(text()).not.toMatch(/Đã trả|Trừ tiền dư/);
    expect(text({ carried_usd: '5' })).toContain('Trừ tiền dư kỳ trước');
    expect(text()).toContain('19 lệnh · 4 thu hồi');
  });
});

it('compares agents only when one of them has an earlier period', () => {
  const agents = (...changes: (number | null)[]) =>
    changes.map((changePct) => ({ changePct }) as AgentDto);
  expect(hasComparison(agents(null, 0, null))).toBe(false);
  expect(hasComparison(agents(null, -3))).toBe(true);
});
