import { ADMIN_ROUTES } from '@/config/admin-nav-config';

// Declaration order is the tab order
export enum TenantTab {
  OVERVIEW = 'overview',
  CONNECTIONS = 'connections',
  STATEMENTS = 'statements',
  TREE = 'tree',
  WALLET = 'wallet',
  DEVELOPERS = 'developers',
  SETTINGS = 'settings'
}

export const TENANT_TAB_PARAM = 'tab';

export function tenantDetailHref(code: string, tab: TenantTab = TenantTab.OVERVIEW): string {
  const base = `${ADMIN_ROUTES.tenants}/${code}`;
  return tab === TenantTab.OVERVIEW ? base : `${base}?${TENANT_TAB_PARAM}=${tab}`;
}

// Next search params can be repeated; keep the first value
export function firstParam(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}
