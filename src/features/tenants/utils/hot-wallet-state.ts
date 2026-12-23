import type { CurrentAdmin } from '@/features/team/api/types';
import { seesAllTenants } from '@/features/team/utils/access';
import { ApiError } from '@/lib/services/base.service';

export enum HotWalletState {
  NOT_OPEN = 'NOT_OPEN',
  FORBIDDEN = 'FORBIDDEN',
  LOADING = 'LOADING',
  ERROR = 'ERROR',
  READY = 'READY'
}

export interface HotWalletFacts {
  isOpen: boolean;
  admin?: CurrentAdmin;
  hasData: boolean;
  // Failure of the balance or of the role lookup
  error: Error | null;
}

const FORBIDDEN = 403;

// One wallet pays every tenant, so payout-svc shows it only to admins who see all of them
export function hotWalletState({ isOpen, admin, hasData, error }: HotWalletFacts): HotWalletState {
  if (!isOpen) return HotWalletState.NOT_OPEN;
  if (admin && !seesAllTenants(admin)) return HotWalletState.FORBIDDEN;
  if (error instanceof ApiError && error.statusCode === FORBIDDEN) return HotWalletState.FORBIDDEN;
  if (error) return HotWalletState.ERROR;
  return hasData ? HotWalletState.READY : HotWalletState.LOADING;
}
