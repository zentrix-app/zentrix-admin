'use client';

import { useQueries } from '@tanstack/react-query';
import { NavCountKey } from '@/config/admin-nav-config';
import { useTenants } from '@/features/tenants/api/queries';
import { StatementStatus } from '@/features/tenants/api/types';
import { adminService } from '@/lib/services/admin.service';

const ATTENTION_STATEMENTS = [StatementStatus.PARTIAL, StatementStatus.FAILED];
// Statements older than this no longer flag the sidebar
const STATEMENT_LOOKBACK_DAYS = 7;
const DAY_MS = 86_400_000;

export function useNavCounts(): Partial<Record<NavCountKey, number>> {
  const { data: tenants = [] } = useTenants();
  const statements = useQueries({
    queries: ATTENTION_STATEMENTS.map((status) => ({
      queryKey: ['nav-counts', 'statements', status],
      queryFn: async () => {
        const from = new Date(Date.now() - STATEMENT_LOOKBACK_DAYS * DAY_MS).toISOString();
        return (await adminService.statements({ status, from, page_size: 1 })).total;
      }
    }))
  });

  return {
    [NavCountKey.WITHDRAWALS]: tenants.reduce((n, t) => n + t.reviewWithdrawalCount, 0),
    [NavCountKey.STATEMENTS]: statements.reduce((n, q) => n + (q.data ?? 0), 0)
  };
}
