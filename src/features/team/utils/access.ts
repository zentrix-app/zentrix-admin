import { enumLookup } from '@/lib/enum-lookup';
import { LoginMethod, type CurrentAdminRaw } from '@/lib/services/team.types';
import { AdminRole, type CurrentAdmin } from '../api/types';

const ROLES = enumLookup(AdminRole);

// Unknown roles get the narrowest one, so a new backend role never unlocks an action
export const normalizeRole = (role: string): AdminRole => ROLES.get(role) ?? AdminRole.TENANT;

export const mapCurrentAdmin = (raw: CurrentAdminRaw): CurrentAdmin => ({
  id: raw.id,
  email: raw.email,
  name: raw.name ?? '',
  role: normalizeRole(raw.role),
  allTenants: raw.all_tenants,
  tenantIds: raw.tenant_ids ?? [],
  emailLogin: raw.login_method === LoginMethod.EMAIL_CODE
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
