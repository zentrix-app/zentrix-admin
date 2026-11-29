import { useQuery } from '@tanstack/react-query';
import { tenantService } from './service';

export const tenantKeys = {
  all: ['tenants'] as const,
  list: () => [...tenantKeys.all, 'list'] as const,
  detail: (code: string) => [...tenantKeys.all, 'detail', code] as const,
  statements: (code: string) => [...tenantKeys.all, 'statements', code] as const
};

export function useTenants() {
  return useQuery({ queryKey: tenantKeys.list(), queryFn: () => tenantService.list() });
}

export function useTenant(code: string) {
  return useQuery({ queryKey: tenantKeys.detail(code), queryFn: () => tenantService.get(code) });
}

export function useTenantStatements(code: string) {
  return useQuery({
    queryKey: tenantKeys.statements(code),
    queryFn: () => tenantService.statements(code)
  });
}
