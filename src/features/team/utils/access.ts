import type { CurrentAdminRaw } from '@/lib/services/team.types';
import { AdminRole, type CurrentAdmin } from '../api/types';

// Unknown roles get the narrower one, so a new backend role never unlocks super-admin UI
export const normalizeRole = (role: string): AdminRole =>
  role === AdminRole.SUPER_ADMIN ? AdminRole.SUPER_ADMIN : AdminRole.OPERATOR;

export const mapCurrentAdmin = (raw: CurrentAdminRaw): CurrentAdmin => ({
  id: raw.id,
  email: raw.email,
  name: raw.name ?? '',
  role: normalizeRole(raw.role),
  allTenants: raw.all_tenants,
  tenantIds: raw.tenant_ids ?? []
});

export const isSuperAdminRole = (admin?: CurrentAdmin): boolean =>
  admin?.role === AdminRole.SUPER_ADMIN;

export const seesAllTenants = (admin?: CurrentAdmin): boolean =>
  isSuperAdminRole(admin) || !!admin?.allTenants;

// tenantId is the tenant UUID, not its code
export function hasTenantAccess(admin: CurrentAdmin | undefined, tenantId: string): boolean {
  if (!admin) return false;
  return seesAllTenants(admin) || admin.tenantIds.includes(tenantId);
}
