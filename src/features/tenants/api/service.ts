import { adminService, ADMIN_MAX_PAGE_SIZE } from '@/lib/services/admin.service';
import { toBrokerTree, type BrokerTreeDto } from './broker-tree';
import { toTenant, toTenantStatement } from './mapper';
import type { TenantDto, TenantStatementDto } from './types';

// Statements shown on a tenant page
const TENANT_STATEMENT_LIMIT = 60;

export const tenantService = {
  async list(): Promise<TenantDto[]> {
    const now = Date.now();
    return (await adminService.tenants()).map((raw) => toTenant(raw, now));
  },

  async brokerTree(tenantId: string): Promise<BrokerTreeDto> {
    return toBrokerTree(await adminService.brokerTree(tenantId));
  },

  async statements(tenantId: string): Promise<TenantStatementDto[]> {
    const page = await adminService.statements({
      tenant_id: tenantId,
      // One row per day: a re-pull replaces the receipt it retried
      latest: true,
      page_size: Math.min(TENANT_STATEMENT_LIMIT, ADMIN_MAX_PAGE_SIZE)
    });
    return page.items.map(toTenantStatement);
  }
};
