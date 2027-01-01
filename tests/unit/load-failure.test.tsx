import { afterEach, describe, expect, it } from 'bun:test';
import * as React from 'react';
import {
  hashKey,
  QueryCache,
  QueryClient,
  QueryClientProvider,
  type QueryState
} from '@tanstack/react-query';
import { AppRouterContext } from 'next/dist/shared/lib/app-router-context.shared-runtime';
import {
  PathnameContext,
  SearchParamsContext
} from 'next/dist/shared/lib/hooks-client-context.shared-runtime';
import { renderToStaticMarkup } from 'react-dom/server';
import Header from '@/components/layout/header';
import { HeaderSlotProvider } from '@/components/layout/header-slot';
import { SidebarLive } from '@/components/layout/sidebar-live';
import { SidebarNav } from '@/components/layout/sidebar-nav';
import { TenantScopeSwitcher } from '@/components/layout/tenant-scope-switcher';
import { SidebarProvider } from '@/components/ui/sidebar';
import { AgentsView } from '@/features/agents/components/agents-view';
import { BillingView } from '@/features/billing/components/billing-view';
import { OverviewView } from '@/features/dashboard/components/overview-view';
import { FlagTenantList } from '@/features/flags/components/flag-tenant-list';
import { FlagsView } from '@/features/flags/components/flags-view';
import { flagKeys } from '@/features/flags/api/queries';
import { emailKeys } from '@/features/emails/api/queries';
import { EmailLogs } from '@/features/emails/components/email-logs';
import { IngestView } from '@/features/ingest/components/ingest-view';
import { ReconciliationView } from '@/features/reconciliation/components/reconciliation-view';
import { SettlementsView } from '@/features/settlements/components/settlements-view';
import { MembersView } from '@/features/members/components/members-view';
import { memberKeys } from '@/features/members/api/queries';
import { sumCounts } from '@/features/navigation/use-nav-counts';
import { PlansView } from '@/features/plans/components/plans-view';
import { statementKeys, usePullStatement } from '@/features/statements/api/queries';
import { useApproveSubmission } from '@/features/statements/api/submission-queries';
import { StatementsView } from '@/features/statements/components/statements-view';
import { ingestKeys, useRetryIngest } from '@/features/ingest/api/queries';
import { IngestSource } from '@/features/ingest/api/types';
import { reconciliationKeys } from '@/features/reconciliation/api/queries';
import { settlementKeys, useReleaseSettlement } from '@/features/settlements/api/queries';
import { AdminRole, type CurrentAdmin } from '@/features/team/api/types';
import { CURRENT_ADMIN_KEY } from '@/features/team/hooks/use-current-admin';
import { AuditFiltersBar } from '@/features/team/components/audit-filters';
import { AuditView } from '@/features/team/components/audit-view';
import { TeamView } from '@/features/team/components/team-view';
import { teamKeys } from '@/features/team/api/queries';
import { TenantScopeField } from '@/features/team/components/tenant-scope-field';
import { tenantKeys } from '@/features/tenants/api/queries';
import { HealthLevel, TenantStatus, type TenantDto } from '@/features/tenants/api/types';
import { ConnectionPanel } from '@/features/tenants/components/detail/connection-panel';
import { StatementsCard } from '@/features/tenants/components/detail/statements-card';
import { StatusCard } from '@/features/tenants/components/detail/status-card';
import { TenantDetailView } from '@/features/tenants/components/detail/tenant-detail-view';
import { TreePanel } from '@/features/tenants/components/detail/tree-panel';
import { TenantsView } from '@/features/tenants/components/list/tenants-view';
import { TenantTab } from '@/features/tenants/routes';
import { TenantScopeProvider } from '@/features/tenants/tenant-scope';
import { UsageView } from '@/features/usage/components/usage-view';
import {
  useApproveWithdrawal,
  useConfirmWithdrawal,
  useFailWithdrawal,
  useRejectWithdrawal,
  walletKeys
} from '@/features/wallet/api/queries';
import { TradesView } from '@/features/trades/components/trades-view';
import { VaultView } from '@/features/vault/components/vault-view';
import { WithdrawalsView } from '@/features/withdrawals/components/withdrawals-view';
import { queryGroup } from '@/lib/query-group';
import { ApiError } from '@/lib/services/base.service';

const failure = new ApiError({ statusCode: 502, message: 'bad gateway' });
const router = {} as React.ContextType<typeof AppRouterContext>;

// Every request has already failed, except the keys that are given data; `stale` fails their refresh too
function failingCache(loaded: Map<string, unknown>, stale: boolean): QueryCache {
  const cache = new QueryCache();
  const build = cache.build.bind(cache) as (...args: unknown[]) => unknown;
  const seeded = (client: unknown, options: { queryKey: readonly unknown[] }, state?: unknown) => {
    const hash = hashKey(options.queryKey);
    const hasData = loaded.has(hash);
    const ok = hasData && !stale;
    const settled: QueryState = {
      data: loaded.get(hash),
      dataUpdateCount: hasData ? 1 : 0,
      dataUpdatedAt: hasData ? Date.now() : 0,
      error: ok ? null : failure,
      errorUpdateCount: ok ? 0 : 1,
      errorUpdatedAt: ok ? 0 : Date.now(),
      fetchFailureCount: 0,
      fetchFailureReason: null,
      fetchMeta: null,
      isInvalidated: false,
      status: ok ? 'success' : 'error',
      fetchStatus: 'idle'
    };
    return build(client, options, state ?? settled);
  };
  return Object.assign(cache, { build: seeded }) as QueryCache;
}

function render(
  node: React.ReactNode,
  loaded: [readonly unknown[], unknown][] = [],
  stale = false
): string {
  const client = new QueryClient({
    queryCache: failingCache(new Map(loaded.map(([key, data]) => [hashKey(key), data])), stale),
    defaultOptions: { queries: { retryOnMount: false, staleTime: Infinity } }
  });
  return renderToStaticMarkup(
    <AppRouterContext.Provider value={router}>
      <PathnameContext.Provider value='/'>
        <SearchParamsContext.Provider value={new URLSearchParams()}>
          <QueryClientProvider client={client}>
            <TenantScopeProvider>
              <SidebarProvider>
                <HeaderSlotProvider>{node}</HeaderSlotProvider>
              </SidebarProvider>
            </TenantScopeProvider>
          </QueryClientProvider>
        </SearchParamsContext.Provider>
      </PathnameContext.Provider>
    </AppRouterContext.Provider>
  );
}

const EMPTY_WORDING =
  /Chưa có (sàn|đại lý|sao kê|lệnh|thao tác|cờ|hoá đơn|gói|thành viên|doanh thu|số liệu)|Không có (việc|lệnh|sàn|hoá đơn|dữ liệu)|Không tìm thấy (thành viên|đại lý)|đều đã có chủ|\b0 (sàn|thành viên|gói|lệnh|tài khoản)/;
const tenant = {
  id: 't1',
  code: 'sim',
  name: 'Sim',
  status: TenantStatus.PAUSED,
  f1Count: 0,
  f2Count: 0,
  unlinkedCount: 0
} as TenantDto;
const flag = { key: 'k', name: 'K', enabled: true, offTenantIds: [] } as never;
const noop = () => {};

const SCREENS: [string, React.ReactNode, string][] = [
  ['members', <MembersView key='s' />, 'Không tải được danh sách thành viên'],
  ['agents', <AgentsView key='s' />, 'Không tải được danh sách đại lý'],
  ['overview', <OverviewView key='s' />, 'Không tải được số liệu tổng quan'],
  ['statements', <StatementsView key='s' />, 'Không tải được danh sách sao kê'],
  ['settlements', <SettlementsView key='s' />, 'Không tải được các kỳ đối soát'],
  ['reconciliation', <ReconciliationView key='s' />, 'Không tải được kết quả đối chiếu'],
  ['refused data', <IngestView key='s' />, 'Không tải được dữ liệu lỗi'],
  ['withdrawals', <WithdrawalsView key='s' />, 'Không tải được danh sách lệnh rút'],
  ['trades', <TradesView key='s' />, 'Không tải được danh sách giao dịch'],
  ['tenants', <TenantsView key='s' />, 'Không tải được danh sách sàn'],
  ['billing', <BillingView key='s' />, 'Không tải được số liệu thu phí'],
  ['plans', <PlansView key='s' />, 'Không tải được gói dịch vụ'],
  ['usage', <UsageView key='s' />, 'Không tải được mức sử dụng'],
  ['flags', <FlagsView key='s' />, 'Không tải được cờ tính năng'],
  ['audit', <AuditView key='s' />, 'Không tải được nhật ký'],
  ['vault', <VaultView key='s' />, 'bad gateway'],
  ['flag tenants', <FlagTenantList key='s' flag={flag} canEdit />, 'Không tải được danh sách sàn'],
  [
    'admin tenant scope',
    <TenantScopeField
      key='s'
      allowAll
      allTenants={false}
      tenantIds={[]}
      onAllChange={noop}
      onIdsChange={noop}
    />,
    'Không tải được danh sách sàn'
  ],
  [
    'audit admin select',
    <AuditFiltersBar key='s' value={{}} onChange={noop} canPickAdmin />,
    'Không tải được danh sách người thao tác'
  ],
  ['broker tree', <TreePanel key='s' tenant={tenant} />, 'Không tải được dữ liệu tuyến'],
  ['tenant status', <StatusCard key='s' tenant={tenant} />, 'Không đọc được cấu hình SSO'],
  [
    'tenant statements',
    <StatementsCard
      key='s'
      tenant={tenant}
      statements={[]}
      query={{
        data: undefined,
        error: failure,
        isLoading: false,
        isFetching: false,
        refetch: noop
      }}
    />,
    'Không tải được sao kê'
  ]
];

describe('a failed request', () => {
  it.each(SCREENS)('%s shows an error with a retry, never an empty state', (_, node, title) => {
    const html = render(node);
    expect(html).toContain(title);
    expect(html).toMatch(/Thử lại|Làm mới/);
    expect(html).not.toContain('internal server error');
    expect(html.match(EMPTY_WORDING)?.[0]).toBeUndefined();
  });

  it('is not counted as zero in the page frame', () => {
    expect(render(<TenantScopeSwitcher />)).toContain('Không tải được danh sách sàn');
    expect(render(<SidebarLive />)).toContain('không đọc được số liệu');
    expect(render(<SidebarNav />)).toContain('Không đọc được số việc cần xử lý');
    const header = render(<Header />);
    expect(header).toContain('Không đọc được số việc cần xử lý');
    expect(header).not.toContain('Không có việc cần xử lý');
  });

  it('in one part of the members page leaves the rest usable', () => {
    const members: [readonly unknown[], unknown] = [memberKeys.list(), { items: [], total: 0 }];
    const html = render(<MembersView />, [members]);
    expect(html).toContain('Không tìm thấy thành viên phù hợp');
    expect(html).toContain('Không tải được tài khoản MT chưa có chủ');
    expect(html).toContain('Không tải được danh sách sàn');
    expect(html).not.toContain('đều đã có chủ');
  });

  it('to load the tenants does not claim that no submission waits', () => {
    const admin = { id: 'a', role: AdminRole.SUPER_ADMIN, allTenants: true, tenantIds: [] };
    const loaded: [readonly unknown[], unknown][] = [
      [CURRENT_ADMIN_KEY, admin as unknown as CurrentAdmin],
      [statementKeys.list(), { items: [], total: 0 }]
    ];
    const waiting = 'Không có sao kê nào chờ duyệt';
    expect(render(<StatementsView />, loaded)).not.toContain(waiting);
    expect(render(<StatementsView />, [...loaded, [tenantKeys.list(), []]])).toContain(waiting);
  });

  it('is told apart from a list that is really empty', () => {
    const none = { items: [], total: 0 };
    const html = render(<MembersView />, [
      [memberKeys.list(), none],
      [memberKeys.unownedMt(), none],
      [tenantKeys.list(), []]
    ]);
    expect(html).toContain('0 thành viên');
    expect(html).toContain('đều đã có chủ');
    expect(html).not.toContain('Không tải được');
  });
});

describe('a failed background refresh', () => {
  const signal = { level: HealthLevel.OK, label: '' };
  const loadedTenant = {
    ...tenant,
    initial: 'S',
    markTone: 1,
    setupGaps: [],
    createdAt: '2026-12-01T00:00:00Z',
    f0Names: [],
    sso: signal,
    webhook: signal,
    statement: signal
  };
  const page = { items: [], total: 0, page: 1, totalPages: 1 };
  const connection = {
    issuer: 'https://login.san.example',
    clientId: 'zentrix',
    hasSsoSecret: true,
    redirectUris: [],
    sharedWith: [],
    webhookPath: '/webhooks/sim',
    hasWebhookSecret: true,
    statementUrl: 'https://api.san.example/statements',
    hasStatementToken: true,
    enabled: true
  };
  const admin = { id: 'a', role: AdminRole.SUPER_ADMIN, allTenants: true, tenantIds: [] };
  const loaded: [readonly unknown[], unknown][] = [
    [CURRENT_ADMIN_KEY, admin],
    [tenantKeys.list(), [loadedTenant]],
    [[...tenantKeys.all, 'connection', 't1'], connection],
    [flagKeys.all, []],
    [teamKeys.members(), []],
    [teamKeys.audit({}, 1), page],
    [emailKeys.logPage({}, 1), page]
  ];

  it.each([
    ['tenant list', <TenantsView key='s' />, 'Danh sách sàn'],
    [
      'tenant form',
      <TenantDetailView key='s' code='sim' tab={TenantTab.CONNECTIONS} />,
      connection.issuer
    ],
    [
      'connection form',
      <ConnectionPanel key='s' tenant={loadedTenant as never} />,
      connection.issuer
    ],
    ['flags', <FlagsView key='s' />, 'Chưa có cờ tính năng nào'],
    ['team', <TeamView key='s' />, 'Nhóm &amp; quyền'],
    ['audit log', <AuditView key='s' />, 'Chưa có thao tác nào'],
    ['email history', <EmailLogs key='s' />, 'Chưa có email nào']
  ] as [string, React.ReactNode, string][])('keeps the %s on screen', (_, node, kept) => {
    const html = render(node, loaded, true);
    expect(html).toContain(kept);
    expect(html).not.toContain('role="alert"');
  });

  it('does not report a tenant as missing when the list could not be read', () => {
    const html = render(<TenantDetailView code='new' tab={TenantTab.OVERVIEW} />, loaded, true);
    expect(html).toContain('Không tải được sàn');
  });
});

describe('a change', () => {
  const realFetch = globalThis.fetch;
  afterEach(() => {
    globalThis.fetch = realFetch;
  });

  // Runs one mutation hook against a backend that accepts everything; returns the keys left fresh
  async function keptFresh<V>(
    useHook: () => { mutateAsync: (vars: V) => Promise<unknown> },
    vars: V,
    keys: (readonly unknown[])[]
  ) {
    globalThis.fetch = (async () =>
      Response.json({
        success: true,
        data: { payments: [], cutoff: 0 }
      })) as unknown as typeof fetch;
    const client = new QueryClient();
    for (const key of keys) client.setQueryData(key, []);
    let run: (vars: V) => Promise<unknown> = async () => undefined;
    const Probe = () => {
      run = useHook().mutateAsync;
      return null;
    };
    renderToStaticMarkup(
      <QueryClientProvider client={client}>
        <Probe />
      </QueryClientProvider>
    );
    await run(vars);
    return keys.filter((key) => !client.getQueryState(key)?.isInvalidated);
  }

  it('to a statement reloads refused lines, comparison and money owed', async () => {
    const keys = [
      statementKeys.list(),
      ingestKeys.list({ date: '2026-12-20' }, 't1', 1),
      reconciliationKeys.day('2026-12-20', 't1'),
      settlementKeys.receivables(),
      tenantKeys.list()
    ];
    const vars = { brokerCode: 'acme', date: '2026-12-20' };
    expect(await keptFresh(usePullStatement, vars, keys)).toEqual([]);
  });

  it('that releases commission reloads the member list', async () => {
    expect(await keptFresh(useReleaseSettlement, { id: 's1' }, [memberKeys.list()])).toEqual([]);
  });

  it('that books commission or moves a withdrawal reloads members and wallets', async () => {
    const keys = [memberKeys.list(), walletKeys.accounts()];
    const retry = { id: 'f1', source: IngestSource.STATEMENT };
    const reasoned = { withdrawalId: 'w1', reason: 'x' };
    expect(await keptFresh(useApproveSubmission, 'b1', keys)).toEqual([]);
    expect(await keptFresh(useRetryIngest, retry, keys)).toEqual([]);
    expect(await keptFresh(useApproveWithdrawal, 'w1', keys)).toEqual([]);
    expect(await keptFresh(useRejectWithdrawal, reasoned, keys)).toEqual([]);
    expect(await keptFresh(useFailWithdrawal, reasoned, keys)).toEqual([]);
    expect(
      await keptFresh(
        useConfirmWithdrawal,
        { withdrawalId: 'w1', txHash: '0x1', blockNumber: 1 },
        keys
      )
    ).toEqual([]);
  });
});

describe('query helpers', () => {
  it('keeps failed, loading and zero counts apart', () => {
    const [zero, two] = [0, 2].map((data) => ({ data, error: null }));
    expect(sumCounts([zero, two])).toBe(2);
    expect(sumCounts([zero, zero])).toBe(0);
    expect(sumCounts([two, { error: null }])).toBeUndefined();
    expect(sumCounts([two, { error: failure }])).toBeNull();
    expect(sumCounts([{ data: 2, error: failure }])).toBe(2);
  });

  it('retries only the queries that failed', async () => {
    const calls: string[] = [];
    const query = (name: string, data: unknown, error: unknown) => ({
      data,
      error,
      isLoading: false,
      isFetching: false,
      refetch: () => calls.push(name)
    });
    const group = queryGroup([query('ok', [], null), query('bad', undefined, failure)]);
    await group.refetch();
    expect(calls).toEqual(['bad']);
    expect(group.error).toBe(failure);
    expect(queryGroup([query('stale', [], failure)]).error).toBeUndefined();
  });
});
