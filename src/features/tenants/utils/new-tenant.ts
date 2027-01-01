import { TenantStatus, type TenantDto } from '../api/types';

// Being set up and never traded: nothing runs yet, so its first key, statement source and activation
// need no confirmation
export const isNewTenant = ({ status, lastTradeAt }: TenantDto): boolean =>
  status === TenantStatus.SETUP && !lastTradeAt;
