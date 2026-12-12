import { MOCK_TENANT_STATEMENTS, MOCK_TENANTS } from './mock';
import { TenantDto, TenantStatementDto } from './types';

// No tenant admin API in the backend yet; resolves design sample data
export const tenantService = {
  async list(): Promise<TenantDto[]> {
    return MOCK_TENANTS;
  },

  async get(code: string): Promise<TenantDto | null> {
    return MOCK_TENANTS.find((t) => t.code === code) ?? null;
  },

  async statements(code: string): Promise<TenantStatementDto[]> {
    return MOCK_TENANT_STATEMENTS[code] ?? [];
  }
};
