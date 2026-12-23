import { initialsOf, toneOf } from '@/lib/identity';
import type {
  AdminAccountRaw,
  AdminCredentialsRaw,
  AuditLogParams,
  AuditLogRaw
} from '@/lib/services/team.types';
import { mapCurrentAdmin } from '../utils/access';
import {
  AdminStatus,
  type AdminCredentials,
  type AuditChange,
  type AuditEntryDto,
  type AuditFilters,
  type TeamMemberDto
} from './types';

const DAY_MS = 86_400_000;
const SYSTEM_ACTOR = 'Hệ thống';

export const toTeamMember = (raw: AdminAccountRaw): TeamMemberDto => ({
  ...mapCurrentAdmin(raw),
  initials: initialsOf(raw.name || raw.email),
  avatarTone: toneOf(raw.id),
  status: raw.status === AdminStatus.ACTIVE ? AdminStatus.ACTIVE : AdminStatus.DISABLED,
  twoFactorEnabled: raw.two_factor_enabled,
  lastLoginAt: raw.last_login_at ?? undefined
});

// otpauth://totp/...?secret=XXXX
export function totpSecretOf(uri: string): string | undefined {
  const query = uri.split('?')[1];
  return (query && new URLSearchParams(query).get('secret')) || undefined;
}

export const toCredentials = (raw: AdminCredentialsRaw): AdminCredentials => ({
  email: raw.admin.email,
  temporaryPassword: raw.temporary_password,
  totpUri: raw.totp_uri,
  totpSecret: totpSecretOf(raw.totp_uri)
});

const isRecord = (value: unknown): value is Record<string, unknown> =>
  !!value && typeof value === 'object' && !Array.isArray(value);

const asText = (value: unknown): string | undefined => {
  if (value === undefined || value === null || value === '') return undefined;
  return typeof value === 'object' ? JSON.stringify(value) : String(value);
};

// Fields that differ between the old and new snapshot
export function auditChanges(before: unknown, after: unknown): AuditChange[] {
  const old = isRecord(before) ? before : {};
  const next = isRecord(after) ? after : {};
  return [...new Set([...Object.keys(old), ...Object.keys(next)])]
    .map((field) => ({ field, before: asText(old[field]), after: asText(next[field]) }))
    .filter((c) => c.before !== c.after);
}

export const toAuditEntry = (raw: AuditLogRaw): AuditEntryDto => ({
  id: raw.id,
  at: raw.created_at,
  actorId: raw.admin_id ?? '',
  actorName: raw.admin_name || raw.admin_email || SYSTEM_ACTOR,
  action: raw.action,
  category: raw.category,
  tenantCode: raw.tenant_code ?? undefined,
  target: raw.target_id,
  changes: auditChanges(raw.old_value, raw.new_value)
});

// The backend reads a bare day as its midnight, so an inclusive end day becomes the next one
const nextDay = (day: string): string =>
  new Date(Date.parse(`${day}T00:00:00Z`) + DAY_MS).toISOString().slice(0, 10);

export const toAuditParams = (
  filters: AuditFilters,
  page: number,
  pageSize: number
): AuditLogParams => ({
  category: filters.category,
  admin_id: filters.adminId,
  tenant_id: filters.tenantId,
  from: filters.fromDay || undefined,
  to: filters.toDay ? nextDay(filters.toDay) : undefined,
  page,
  page_size: pageSize
});
