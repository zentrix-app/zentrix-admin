import { z } from 'zod';
import type { UpdateAdminBody } from '@/lib/services/team.types';
import { AdminRole, type TeamMemberDto } from './api/types';
import { MAX_PASSWORD_BYTES, MIN_PASSWORD_LENGTH } from './constants';

const MAX_NAME_LENGTH = 120;
const TOTP_RE = /^\d{6}$/;
const NEED_TENANT = 'Chọn ít nhất một sàn';

const access = {
  name: z.string().trim().min(1, 'Vui lòng nhập tên').max(MAX_NAME_LENGTH, 'Tên quá dài'),
  role: z.enum(AdminRole),
  allTenants: z.boolean(),
  tenantIds: z.array(z.string())
};

type AccessValues = { role: AdminRole; allTenants: boolean; tenantIds: string[] };

// A super admin always reaches every tenant; a broker's own account only the ones picked
const reachesAll = (v: AccessValues) =>
  v.role === AdminRole.SUPER_ADMIN || (v.role === AdminRole.OPERATOR && v.allTenants);
const hasScope = (v: AccessValues) => reachesAll(v) || v.tenantIds.length > 0;
const scopeIssue = { message: NEED_TENANT, path: ['tenantIds'] };

export const createAdminSchema = z
  .object({
    email: z.string().trim().min(1, 'Vui lòng nhập email').email('Email không đúng định dạng'),
    ...access
  })
  .refine(hasScope, scopeIssue);

// Same fields as creating, but an existing account's email cannot change
export const editAdminSchema = z
  .object({ email: z.string(), ...access })
  .refine(hasScope, scopeIssue);

export type AdminFormValues = z.infer<typeof createAdminSchema>;

export const adminFormValues = (member: TeamMemberDto | null): AdminFormValues => ({
  email: member?.email ?? '',
  name: member?.name ?? '',
  role: member?.role ?? AdminRole.OPERATOR,
  allTenants: member?.allTenants ?? false,
  tenantIds: member?.tenantIds ?? []
});

// Request scope
export function accessBody(value: AdminFormValues) {
  const allTenants = reachesAll(value);
  return {
    name: value.name.trim(),
    role: value.role,
    all_tenants: allTenants,
    tenant_ids: allTenants ? [] : value.tenantIds
  };
}

const sameIds = (a: string[], b: string[]) =>
  a.length === b.length && a.every((id) => b.includes(id));

// Only what was edited: resending an untouched role or scope could undo another admin's change
export function changedAccess(before: AdminFormValues, value: AdminFormValues): UpdateAdminBody {
  const next = accessBody(value);
  const name = next.name === before.name.trim() ? undefined : { name: next.name };
  if (value.role !== before.role) {
    // A new operator or broker account needs the scope picked here; a super admin has none to pick
    return { ...name, ...(value.role === AdminRole.SUPER_ADMIN ? { role: next.role } : next) };
  }
  if (value.role === AdminRole.SUPER_ADMIN) return { ...name };
  return {
    ...name,
    ...(next.all_tenants !== before.allTenants && { all_tenants: next.all_tenants }),
    ...(!sameIds(next.tenant_ids, before.tenantIds) && { tenant_ids: next.tenant_ids })
  };
}

// bcrypt counts bytes, and accented letters take more than one
const byteLength = (value: string) => new TextEncoder().encode(value).length;

export const changePasswordSchema = z
  .object({
    current: z.string().min(1, 'Vui lòng nhập mật khẩu hiện tại'),
    next: z
      .string()
      .min(MIN_PASSWORD_LENGTH, `Mật khẩu mới cần ít nhất ${MIN_PASSWORD_LENGTH} ký tự`)
      .refine((v) => byteLength(v) <= MAX_PASSWORD_BYTES, 'Mật khẩu mới quá dài'),
    confirm: z.string(),
    totp: z.string().trim().regex(TOTP_RE, 'Nhập đủ 6 số')
  })
  .refine((v) => v.next === v.confirm, { message: 'Hai mật khẩu mới chưa khớp', path: ['confirm'] })
  .refine((v) => v.next !== v.current, {
    message: 'Mật khẩu mới phải khác mật khẩu hiện tại',
    path: ['next']
  });
