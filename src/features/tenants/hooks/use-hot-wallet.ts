import { useHotWalletBalance } from '@/features/payout/api/queries';
import { useCurrentAdmin } from '@/features/team/hooks/use-current-admin';
import { seesAllTenants } from '@/features/team/utils/access';
import { TenantStatus, type TenantDto } from '../api/types';
import { hotWalletState } from '../utils/hot-wallet-state';

// Hot wallet balance, requested only for an admin who may read it
export function useHotWallet(tenant: TenantDto) {
  const isOpen = tenant.status !== TenantStatus.SETUP;
  const role = useCurrentAdmin();
  const balance = useHotWalletBalance(isOpen && seesAllTenants(role.admin));
  const error = balance.error ?? (role.admin ? null : role.error);
  return {
    state: hotWalletState({ isOpen, admin: role.admin, hasData: !!balance.data, error }),
    balance: balance.data,
    error,
    retry: () => void (role.admin ? balance.refetch() : role.refetch()),
    retrying: balance.isFetching || role.isFetching
  };
}
