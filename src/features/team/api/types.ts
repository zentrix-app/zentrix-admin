import type { ZAvatarTone } from '@/components/zentrix/primitives';

export enum AdminRole {
  SUPER_ADMIN = 'SUPER_ADMIN',
  OPERATOR = 'OPERATOR',
  // Read-only account of one broker
  TENANT = 'TENANT'
}

export enum AdminStatus {
  ACTIVE = 'ACTIVE',
  DISABLED = 'DISABLED'
}

export interface CurrentAdmin {
  id: string;
  email: string;
  name: string;
  role: AdminRole;
  allTenants: boolean;
  // Tenant UUIDs; only meaningful when allTenants is false
  tenantIds: string[];
  // The server signs admins in with an emailed code: no passwords, and a fixed list of accounts
  emailLogin: boolean;
}

export interface TeamMemberDto extends CurrentAdmin {
  initials: string;
  avatarTone: ZAvatarTone;
  status: AdminStatus;
  twoFactorEnabled: boolean;
  lastLoginAt?: string;
}

// Shown once after creating an admin or resetting their credentials
export interface AdminCredentials {
  email: string;
  temporaryPassword: string;
  totpUri: string;
  // Key for typing into an authenticator app by hand
  totpSecret?: string;
}

export enum AuditCategory {
  WITHDRAWAL = 'WITHDRAWAL',
  WALLET = 'WALLET',
  STATEMENT = 'STATEMENT',
  TENANT = 'TENANT',
  CONNECTION = 'CONNECTION',
  TEAM = 'TEAM',
  BILLING = 'BILLING',
  FLAG = 'FLAG',
  EMAIL = 'EMAIL',
  SETTLEMENT = 'SETTLEMENT',
  MEMBER = 'MEMBER',
  PARTNER = 'PARTNER',
  KYC = 'KYC',
  SUPPORT = 'SUPPORT'
}

export interface AuditEntryDto {
  id: string;
  at: string;
  actorId: string;
  actorName: string;
  action: string;
  // Raw category, kept when the backend adds one this build does not know
  category: string;
  // Absent for platform-wide actions (team, plans)
  tenantCode?: string;
  target: string;
  changes: AuditChange[];
}

export interface AuditChange {
  field: string;
  before?: string;
  after?: string;
}

export interface AuditFilters {
  category?: AuditCategory;
  adminId?: string;
  tenantId?: string;
  // Calendar days in the report time zone, both inclusive
  fromDay?: string;
  toDay?: string;
}
