'use client';

import { useQueries, useQuery } from '@tanstack/react-query';
import { NavCountKey, type AdminNavItem } from '@/config/admin-nav-config';
import { IngestStatus } from '@/features/ingest/api/types';
import { kycKeys } from '@/features/kyc/api/queries';
import { KycStatus } from '@/features/kyc/api/types';
import { supportKeys } from '@/features/support/api/queries';
import { TicketStatus } from '@/features/support/api/types';
import { Capability } from '@/features/team/capabilities';
import { useCurrentAdmin } from '@/features/team/hooks/use-current-admin';
import { StatementStatus } from '@/features/tenants/api/types';
import { walletKeys } from '@/features/wallet/api/queries';
import { WithdrawalStatus } from '@/features/wallet/api/types';
import { hasFailed } from '@/lib/query-group';
import { reportDaysAgo } from '@/lib/report-day';
import { adminService } from '@/lib/services/admin.service';
import type { AdminWithdrawalSummaryRaw } from '@/lib/services/admin.types';
import { complianceApi } from '@/lib/services/compliance.service';
import { financeReadApi } from '@/lib/services/finance.service';

export const NAV_COUNTS_KEY = ['nav-counts'] as const;

const ATTENTION_STATEMENTS = [StatementStatus.PARTIAL, StatementStatus.FAILED];
// Statements older than this no longer flag the sidebar
const STATEMENT_LOOKBACK_DAYS = 7;

const ATTENTION_WITHDRAWALS = new Set<string>([
  WithdrawalStatus.NEEDS_REVIEW,
  WithdrawalStatus.PENDING_APPROVAL
]);
// Queues that members fill at any time
const QUEUE_REFRESH_MS = 60_000;
// Only the total is read, so one row is enough
const COUNT_PAGE = { page: 1, page_size: 1 } as const;

// Withdrawals that wait for an admin
export const countAttention = (summary: AdminWithdrawalSummaryRaw[]): number =>
  summary.reduce((n, row) => (ATTENTION_WITHDRAWALS.has(row.status) ? n + row.count : n), 0);

// Null means the request failed, undefined that it is still loading; neither is zero
export type NavCount = number | null | undefined;

interface CountQuery {
  data?: number;
  error: unknown;
}

export function sumCounts(queries: CountQuery[]): NavCount {
  if (queries.some(hasFailed)) return null;
  if (queries.some((q) => q.data === undefined)) return undefined;
  return queries.reduce((n, q) => n + (q.data ?? 0), 0);
}

// Badge of a menu entry; one that stands for several pages adds them up, and is unknown when one of them is
export function itemCount(
  { countKey, tabs }: Pick<AdminNavItem, 'countKey' | 'tabs'>,
  counts: Record<NavCountKey, NavCount>
): NavCount {
  const keys = tabs ? tabs.flatMap((tab) => tab.countKey ?? []) : countKey ? [countKey] : [];
  const values = keys.map((key) => counts[key]);
  if (values.includes(null)) return null;
  if (!values.length || values.includes(undefined)) return undefined;
  return values.reduce<number>((n, value) => n + (value ?? 0), 0);
}

// Work waiting for this admin, in every tenant they see or in one of them
export function useNavCounts(tenantId?: string): Record<NavCountKey, NavCount> {
  const { admin, can, isError } = useCurrentAdmin();
  const settles = can(Capability.SETTLE_WITHDRAWAL);
  const resolves = can(Capability.RESOLVE_INGEST);
  const reviews = can(Capability.REVIEW_KYC);
  const answers = can(Capability.ANSWER_SUPPORT);
  // Work this admin cannot do is not waiting for them; until the role is known nothing is counted
  const mine = (allowed: boolean, query: CountQuery): NavCount => {
    if (allowed) return sumCounts([query]);
    if (admin) return 0;
    return isError ? null : undefined;
  };
  const withdrawals = useQuery({
    queryKey: walletKeys.withdrawalSummary(tenantId),
    queryFn: () => adminService.withdrawalSummary(tenantId),
    select: countAttention,
    enabled: settles,
    refetchInterval: QUEUE_REFRESH_MS
  });
  const statements = useQueries({
    queries: ATTENTION_STATEMENTS.map((status) => ({
      queryKey: [...NAV_COUNTS_KEY, 'statements', status, tenantId],
      queryFn: async () => {
        const from = reportDaysAgo(STATEMENT_LOOKBACK_DAYS);
        // Only the newest receipt per day counts: a successful re-pull clears the flag
        const params = { status, from, latest: true, tenant_id: tenantId, ...COUNT_PAGE };
        return (await adminService.statements(params)).total;
      }
    }))
  });
  const failures = useQuery({
    queryKey: [...NAV_COUNTS_KEY, 'ingest-failures', tenantId],
    queryFn: async () =>
      (
        await financeReadApi.ingestFailures({
          status: IngestStatus.OPEN,
          tenant_id: tenantId,
          ...COUNT_PAGE
        })
      ).total,
    enabled: resolves
  });
  // Under the feature's own keys, so a decision or a reply refreshes the count
  const profiles = useQuery({
    queryKey: [...kycKeys.lists(), 'waiting', tenantId],
    queryFn: async () =>
      (
        await complianceApi.kycList({
          status: KycStatus.PENDING,
          tenant_id: tenantId,
          ...COUNT_PAGE
        })
      ).total,
    enabled: reviews,
    refetchInterval: QUEUE_REFRESH_MS
  });
  const tickets = useQuery({
    queryKey: [...supportKeys.all, 'waiting', tenantId],
    queryFn: async () =>
      (
        await complianceApi.tickets({
          status: TicketStatus.OPEN,
          tenant_id: tenantId,
          ...COUNT_PAGE
        })
      ).total,
    enabled: answers,
    refetchInterval: QUEUE_REFRESH_MS
  });

  return {
    [NavCountKey.WITHDRAWALS]: mine(settles, withdrawals),
    [NavCountKey.STATEMENTS]: sumCounts(statements),
    [NavCountKey.INGEST_FAILURES]: mine(resolves, failures),
    [NavCountKey.KYC]: mine(reviews, profiles),
    [NavCountKey.SUPPORT]: mine(answers, tickets)
  };
}
