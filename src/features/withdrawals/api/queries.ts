'use client';

import * as React from 'react';
import { useTenants } from '@/features/tenants/api/queries';
import { payoutKeys } from '@/features/payout/api/queries';
import { payoutService } from '@/features/payout/api/service';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { AdminRole } from '@/features/team/api/types';
import { useCurrentAdmin } from '@/features/team/hooks/use-current-admin';
import { walletService } from '@/features/wallet/api/service';
import { invalidateWithdrawalViews, walletKeys } from '@/features/wallet/api/queries';
import type { WithdrawalView } from '../types';
import { indexTenants, toWithdrawalView } from './mapper';
import { withdrawalService } from './service';

// Withdrawals move through the payout watcher every few seconds
const WITHDRAWAL_REFRESH_MS = 30_000;

// Shares the wallet key so confirm/fail mutations refresh this list
export function useAdminWithdrawals() {
  return useQuery({
    queryKey: walletKeys.withdrawals(),
    queryFn: () => withdrawalService.list(),
    refetchInterval: WITHDRAWAL_REFRESH_MS
  });
}

// Admin withdrawal rows as view models for the queue
export function useWithdrawalViews() {
  const history = useAdminWithdrawals();
  const { data: tenants = [] } = useTenants();
  const rows = React.useMemo<WithdrawalView[]>(() => {
    const index = indexTenants(tenants);
    return (history.data?.items ?? []).map((raw) => toWithdrawalView(raw, index));
  }, [history.data, tenants]);
  return { ...history, rows, total: history.data?.total ?? 0 };
}

// The backend refuses this to a broker's own account
export function useWithdrawalLimits() {
  const { admin } = useCurrentAdmin();
  return useQuery({
    queryKey: [...walletKeys.all, 'withdrawal-limits'],
    queryFn: () => walletService.withdrawalLimits(),
    enabled: !!admin && admin.role !== AdminRole.TENANT
  });
}

// Only operators have a limit; without an answer the backend still refuses above it
export function useOperatorApprovalMax() {
  const { admin } = useCurrentAdmin();
  const { data } = useWithdrawalLimits();
  return admin?.role === AdminRole.OPERATOR ? data?.operator_approval_max : undefined;
}

export interface RecheckResult {
  checked: number;
  failed: number;
}

// Re-queries payout-svc for each selected withdrawal, then reloads the list
export function useRecheckOnChain() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (ids: string[]): Promise<RecheckResult> => {
      const results = await Promise.allSettled(
        ids.map((id) =>
          queryClient.fetchQuery({
            queryKey: payoutKeys.detail(id),
            queryFn: () => payoutService.getPayoutStatus(id),
            staleTime: 0
          })
        )
      );
      const failed = results.filter((r) => r.status === 'rejected').length;
      return { checked: ids.length - failed, failed };
    },
    onSettled: () => invalidateWithdrawalViews(queryClient)
  });
}
