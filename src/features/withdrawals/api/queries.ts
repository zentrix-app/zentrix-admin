'use client';

import * as React from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTenants } from '@/features/tenants/api/queries';
import { payoutKeys } from '@/features/payout/api/queries';
import { payoutService } from '@/features/payout/api/service';
import { useWithdrawalsHistory, walletKeys } from '@/features/wallet/api/queries';
import type { WithdrawalView } from '../types';
import { indexTenants, toWithdrawalView } from './mapper';

// Withdrawal history from wallet-svc enriched into view models for the admin queue
export function useWithdrawalViews() {
  const history = useWithdrawalsHistory();
  const { data: tenants = [] } = useTenants();
  const rows = React.useMemo<WithdrawalView[]>(() => {
    const index = indexTenants(tenants);
    return (history.data ?? []).map((record) => toWithdrawalView(record, index));
  }, [history.data, tenants]);
  return { ...history, rows };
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
    onSettled: () => queryClient.invalidateQueries({ queryKey: walletKeys.withdrawals() })
  });
}
