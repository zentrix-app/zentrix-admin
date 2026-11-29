import { ADMIN_ROUTES } from '@/config/admin-nav-config';
import { Dim, Measure } from '@/features/analytics/api/types';
import { F1Tab } from '@/features/analytics/view-presets';

export enum TenantSeg {
  COMMISSION = 'commission',
  LOT = 'lot',
  MEMBERS = 'members'
}

export enum SymbolSeg {
  SYMBOL = 'symbol',
  ACCOUNT = 'account'
}

export enum GeoSeg {
  COUNTRY = 'country',
  CITY = 'city'
}

export const TENANT_SEG: Record<TenantSeg, { label: string; measure: Measure }> = {
  [TenantSeg.COMMISSION]: { label: 'Hoa hồng', measure: Measure.COMMISSION },
  [TenantSeg.LOT]: { label: 'Lot', measure: Measure.LOT },
  [TenantSeg.MEMBERS]: { label: 'Thành viên', measure: Measure.MEMBER_TOTAL }
};

export const F1_TAB: Record<F1Tab, { label: string }> = {
  [F1Tab.TOP]: { label: 'Top' },
  [F1Tab.NEW]: { label: 'Mới' }
};

export const SYMBOL_SEG: Record<SymbolSeg, { label: string; dim: Dim }> = {
  [SymbolSeg.SYMBOL]: { label: 'Symbol', dim: Dim.SYMBOL },
  [SymbolSeg.ACCOUNT]: { label: 'Loại tài khoản', dim: Dim.ACCOUNT }
};

export const GEO_SEG: Record<GeoSeg, { label: string; dim: Dim }> = {
  [GeoSeg.COUNTRY]: { label: 'Quốc gia', dim: Dim.COUNTRY },
  [GeoSeg.CITY]: { label: 'Thành phố', dim: Dim.CITY }
};

export const BREAKDOWN_FOOTER = {
  tenant: { label: 'Mở bảng sàn', href: ADMIN_ROUTES.tenants },
  agent: { label: 'Mở bảng đại lý F1', href: ADMIN_ROUTES.agents },
  symbol: { label: 'Xem tất cả symbol', collapseLabel: 'Thu gọn' },
  geo: { label: 'Xem tất cả khu vực', collapseLabel: 'Thu gọn' }
} as const;

export const segOptions = <T extends string>(table: Record<T, { label: string }>) =>
  (Object.keys(table) as T[]).map((value) => ({ value, label: table[value].label }));
