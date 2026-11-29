export enum UserTier {
  F0 = 'F0',
  F1 = 'F1',
  F2 = 'F2'
}
export type UserStatus = 'active' | 'banned';
export type ReferralStatus = 'linked' | 'unlinked';

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  tier: UserTier;
  status: UserStatus;
  tenantId?: string;
  tenantUserId?: string;
  referralCode?: string;
  referralStatus?: ReferralStatus;
  createdAt?: string;
}

export interface RegisterRequestPayload {
  name: string;
  email: string;
  password: string;
  referralCode?: string;
}

export interface LoginRequestPayload {
  email: string;
  password: string;
  // 6-digit admin TOTP required by auth-svc /auth/admin/login
  totp_code?: string;
}

// `data` of auth-svc POST /auth/login and /auth/token/refresh.
export interface AuthTokenBackendResponse {
  status: boolean;
  access_token: string;
  refresh_token: string;
}

// `data` of auth-svc GET /auth/me (user tokens only).
export interface BackendProfileDto {
  id: number;
  email: string;
  name: string;
  email_verified: boolean;
  status: string;
}

export interface BackendUserDto {
  public_id: string;
  name: string;
  email: string;
  created_at?: string;
  updated_at?: string;
}

const F0_ROLES = new Set(['F0', 'ROLE_F0', 'MASTER']);
const F1_ROLES = new Set(['F1', 'ROLE_F1', 'SUB_IB']);

export function normalizeTier(role?: string | null): UserTier {
  const upper = role?.toUpperCase() ?? '';
  if (F0_ROLES.has(upper)) return UserTier.F0;
  if (F1_ROLES.has(upper)) return UserTier.F1;
  return UserTier.F2;
}
