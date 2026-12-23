'use client';

import { useQueries, useQuery } from '@tanstack/react-query';
import { NavCountKey } from '@/config/admin-nav-config';
import { StatementStatus } from '@/features/tenants/api/types';
import { walletKeys } from '@/features/wallet/api/queries';
import { WithdrawalStatus } from '@/features/wallet/api/types';
import { hasFailed } from '@/lib/query-group';
import { reportDaysAgo } from '@/lib/report-day';
import { adminService } from '@/lib/services/admin.service';
import type { AdminWithdrawalSummaryRaw } from '@/lib/services/admin.types';

export const NAV_COUNTS_KEY = ['nav-counts'] as const;

const ATTENTION_STATEMENTS = [StatementStatus.PARTIAL, StatementStatus.FAILED];
// Statements older than this no longer flag the sidebar
const STATEMENT_LOOKBACK_DAYS = 7;

const ATTENTION_WITHDRAWALS = new Set<string>([
  WithdrawalStatus.NEEDS_REVIEW,
  WithdrawalStatus.PENDING_APPROVAL
]);
const WITHDRAWAL_REFRESH_MS = 60_000;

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

export function useNavCounts(): Partial<Record<NavCountKey, NavCount>> {
  const withdrawals = useQuery({
    queryKey: walletKeys.withdrawalSummary(),
    queryFn: () => adminService.withdrawalSummary(),
    select: countAttention,
    refetchInterval: WITHDRAWAL_REFRESH_MS
  });
  const statements = useQueries({
    queries: ATTENTION_STATEMENTS.map((status) => ({
      queryKey: [...NAV_COUNTS_KEY, 'statements', status],
      queryFn: async () => {
        const from = reportDaysAgo(STATEMENT_LOOKBACK_DAYS);
        // Only the newest receipt per day counts: a successful re-pull clears the flag
        return (await adminService.statements({ status, from, latest: true, page_size: 1 })).total;
      }
    }))
  });

  return {
    [NavCountKey.WITHDRAWALS]: sumCounts([withdrawals]),
    [NavCountKey.STATEMENTS]: sumCounts(statements)
  };
}
