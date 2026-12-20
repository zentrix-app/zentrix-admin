import type { ZAvatarTone } from '@/components/zentrix/primitives';

export enum TeamRole {
  OWNER = 'OWNER',
  OPERATIONS = 'OPERATIONS',
  ACCOUNTING = 'ACCOUNTING',
  SUPPORT = 'SUPPORT'
}

export enum Permission {
  VIEW_DATA = 'VIEW_DATA',
  APPROVE_WITHDRAWAL = 'APPROVE_WITHDRAWAL',
  MANAGE_STATEMENTS = 'MANAGE_STATEMENTS',
  EDIT_CONNECTION = 'EDIT_CONNECTION',
  ADD_TENANT = 'ADD_TENANT',
  MANAGE_TEAM = 'MANAGE_TEAM'
}

export enum MemberStatus {
  ACTIVE = 'ACTIVE',
  INVITED = 'INVITED'
}

export enum AuditCategory {
  STATEMENT = 'STATEMENT',
  WITHDRAWAL = 'WITHDRAWAL',
  CONNECTION = 'CONNECTION',
  TEAM = 'TEAM',
  SUPPORT = 'SUPPORT'
}

export interface TeamMemberDto {
  id: string;
  // Empty until an invited member accepts and sets a name
  name?: string;
  initials: string;
  avatarTone: ZAvatarTone;
  email: string;
  role: TeamRole;
  // Empty list means every tenant
  tenantCodes: string[];
  twoFactorEnabled: boolean;
  status: MemberStatus;
  lastActiveLabel: string;
}

export interface TeamSettingsDto {
  requireTwoFactor: boolean;
}

export type RolePermissionMatrix = Record<TeamRole, ReadonlySet<Permission>>;

export interface AuditEntryDto {
  id: string;
  // ISO timestamp
  at: string;
  actorId: string;
  action: string;
  // Absent for platform-wide actions (team, settings)
  tenantCode?: string;
  category: AuditCategory;
}

export interface AuditLogDto {
  // ISO timestamp the log was read at; anchors "today" in time labels
  asOf: string;
  entries: AuditEntryDto[];
}
