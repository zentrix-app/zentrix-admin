export enum TenantStatus {
  ACTIVE = 'ACTIVE',
  MAINTENANCE = 'MAINTENANCE'
}

export interface TenantItem {
  id: string;
  code: string;
  name: string;
  status: TenantStatus;
  defaultRate: string;
  f0Status: string;
}

export const DEFAULT_F0_TENANT_ID = '00000000-0000-0000-0000-000000005101';
export const DEFAULT_F0_TENANT_USER_ID = '00000000-0000-0000-0000-000000005201';
export const DEFAULT_F0_RATE = '0.40';
export const MIN_F0_RATE = 0.01;
export const MAX_F0_RATE = 1;

export const DEFAULT_TENANTS: TenantItem[] = [
  {
    id: DEFAULT_F0_TENANT_ID,
    code: 'sim',
    name: 'Broker Simulator (Dev)',
    status: TenantStatus.ACTIVE,
    defaultRate: '40%',
    f0Status: 'Đã gán F0 Master'
  },
  {
    id: 'binance-global-tenant',
    code: 'binance',
    name: 'Binance Exchange Partner',
    status: TenantStatus.ACTIVE,
    defaultRate: '35%',
    f0Status: 'Sẵn sàng cấu hình'
  },
  {
    id: 'okx-global-tenant',
    code: 'okx',
    name: 'OKX Partner Network',
    status: TenantStatus.ACTIVE,
    defaultRate: '30%',
    f0Status: 'Sẵn sàng cấu hình'
  }
];
