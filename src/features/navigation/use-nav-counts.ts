'use client';

import { useQueries } from '@tanstack/react-query';
import { NavCountKey } from '@/config/admin-nav-config';
import { useTenants } from '@/features/tenants/api/queries';
import { StatementStatus } from '@/features/tenants/api/types';
import { reportDaysAgo } from '@/lib/report-day';
import { adminService } from '@/lib/services/admin.service';

export const NAV_COUNTS_KEY = ['nav-counts'] as const;

const ATTENTION_STATEMENTS = [StatementStatus.PARTIAL, StatementStatus.FAILED];
// Statements older than this no longer flag the sidebar
const STATEMENT_LOOKBACK_DAYS = 7;

export function useNavCounts(): Partial<Record<NavCountKey, number>> {
  const { data: tenants = [] } = useTenants();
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
    [NavCountKey.WITHDRAWALS]: tenants.reduce((n, t) => n + t.reviewWithdrawalCount, 0),
    [NavCountKey.STATEMENTS]: statements.reduce((n, q) => n + (q.data ?? 0), 0)
  };
}
