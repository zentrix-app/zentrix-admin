import type { RoleSharesRaw } from '@/lib/services/admin.types';

// Commission by the role each person had in the trade, net of clawbacks; decimal strings that add up to a total
export interface RoleShares {
  f0: string;
  f1: string;
  f2: string;
}

// Absent on a backend without the breakdown
export const toRoleShares = (raw?: RoleSharesRaw): RoleShares | undefined =>
  raw && { f0: raw.f0_usd, f1: raw.f1_usd, f2: raw.f2_usd };
