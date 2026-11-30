export enum UserTier {
  F0 = 'F0',
  F1 = 'F1',
  F2 = 'F2'
}

const F0_ROLES = new Set(['F0', 'ROLE_F0', 'MASTER']);
const F1_ROLES = new Set(['F1', 'ROLE_F1', 'SUB_IB']);

export function normalizeTier(role?: string | null): UserTier {
  const upper = role?.toUpperCase() ?? '';
  if (F0_ROLES.has(upper)) return UserTier.F0;
  if (F1_ROLES.has(upper)) return UserTier.F1;
  return UserTier.F2;
}
