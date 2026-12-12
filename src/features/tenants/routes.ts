import { ADMIN_ROUTES } from '@/config/admin-nav-config';

// Declaration order is the tab order: design tabs first, SaaS tabs appended
export enum TenantTab {
  OVERVIEW = 'overview',
  CONNECTIONS = 'connections',
  STATEMENTS = 'statements',
  TREE = 'tree',
  WALLET = 'wallet',
  NOTIFICATIONS = 'notifications',
  SETTINGS = 'settings',
  PLAN = 'plan',
  DEVELOPERS = 'developers',
  FEATURES = 'features'
}

export const TENANT_TAB_PARAM = 'tab';
export const WIZARD_STEP_PARAM = 'step';
export const WIZARD_CODE_PARAM = 'code';

export function tenantDetailHref(code: string, tab: TenantTab = TenantTab.OVERVIEW): string {
  const base = `${ADMIN_ROUTES.tenants}/${code}`;
  return tab === TenantTab.OVERVIEW ? base : `${base}?${TENANT_TAB_PARAM}=${tab}`;
}

export function tenantWizardHref(step: number, code?: string): string {
  const params = new URLSearchParams({ [WIZARD_STEP_PARAM]: String(step) });
  if (code) params.set(WIZARD_CODE_PARAM, code);
  return `${ADMIN_ROUTES.tenantNew}?${params.toString()}`;
}

// Next search params can be repeated; keep the first value
export function firstParam(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}
