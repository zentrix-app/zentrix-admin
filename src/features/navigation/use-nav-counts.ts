'use client';

import { useQueries } from '@tanstack/react-query';
import { NavCountKey } from '@/config/admin-nav-config';
import { tenantKeys, useTenants } from '@/features/tenants/api/queries';
import { tenantService } from '@/features/tenants/api/service';
import { StatementStatus } from '@/features/tenants/api/types';
import { useWithdrawalsHistory } from '@/features/wallet/api/queries';
import { WithdrawalStatus } from '@/features/wallet/api/types';

const ATTENTION_STATEMENTS = new Set([StatementStatus.PARTIAL, StatementStatus.FAILED]);
const ATTENTION_WITHDRAWALS = new Set([WithdrawalStatus.NEEDS_REVIEW]);

export function useNavCounts(): Partial<Record<NavCountKey, number>> {
  const { data: withdrawals = [] } = useWithdrawalsHistory();
  const { data: tenants = [] } = useTenants();
  const statements = useQueries({
    queries: tenants.map(({ code }) => ({
      queryKey: tenantKeys.statements(code),
      queryFn: () => tenantService.statements(code)
    }))
  });

  const statementCount = statements
    .flatMap((q) => q.data ?? [])
    .filter((s) => ATTENTION_STATEMENTS.has(s.status)).length;

  return {
    [NavCountKey.WITHDRAWALS]: withdrawals.filter((w) => ATTENTION_WITHDRAWALS.has(w.status))
      .length,
    [NavCountKey.STATEMENTS]: statementCount
  };
}
