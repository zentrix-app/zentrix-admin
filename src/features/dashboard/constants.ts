import { ADMIN_ROUTES } from '@/config/admin-nav-config';
import { CommissionKind, Dim, Kpi, Measure } from '@/features/analytics/api/types';

export interface KpiMeta {
  label: string;
  // Column label in breakdown cards
  short: string;
  unit?: string;
  // Headline value and the measure charted / broken down
  valueMeasure: Measure;
  measure: Measure;
}

export const KPI_META: Record<Kpi, KpiMeta> = {
  [Kpi.COMMISSION]: {
    label: 'Hoa hồng xử lý',
    short: 'Hoa hồng',
    unit: 'USD',
    valueMeasure: Measure.COMMISSION,
    measure: Measure.COMMISSION
  },
  [Kpi.LOT]: {
    label: 'Khối lượng',
    short: 'Lot',
    unit: 'lot',
    valueMeasure: Measure.LOT,
    measure: Measure.LOT
  },
  [Kpi.TRADES]: {
    label: 'Lệnh đóng',
    short: 'Lệnh đóng',
    valueMeasure: Measure.TRADES,
    measure: Measure.TRADES
  },
  [Kpi.NEW_MEMBERS]: {
    label: 'Thành viên mới',
    short: 'Thành viên mới',
    valueMeasure: Measure.NEW_MEMBERS,
    measure: Measure.NEW_MEMBERS
  },
  [Kpi.WITHDRAWALS]: {
    label: 'Rút tiền',
    short: 'USDT rút',
    valueMeasure: Measure.WD_COUNT,
    measure: Measure.WD_AMOUNT
  }
};

// Commission KPI when only clawbacks are selected
export const CLAWBACK_META: Pick<KpiMeta, 'label' | 'short'> = {
  label: 'Hoa hồng thu hồi',
  short: 'Thu hồi'
};

export const KPI_ORDER = Object.values(Kpi);

export const MEASURE_LABEL: Record<Measure, string> = {
  [Measure.COMMISSION]: 'Hoa hồng xử lý',
  [Measure.CLAWBACK]: 'Thu hồi',
  [Measure.LOT]: 'Lot',
  [Measure.TRADES]: 'Lệnh đóng',
  [Measure.NEW_MEMBERS]: 'Thành viên mới',
  [Measure.WD_COUNT]: 'Lệnh rút',
  [Measure.WD_AMOUNT]: 'Rút tiền (USDT)',
  [Measure.MEMBER_TOTAL]: 'Thành viên'
};

export interface DimMeta {
  label: string;
  // Lower-case noun for "Lọc theo … này"
  noun: string;
  search: string;
  href?: (id: string) => string;
  linkLabel?: string;
}

export const DIM_META: Record<Dim, DimMeta> = {
  [Dim.TENANT]: {
    label: 'Sàn',
    noun: 'sàn',
    search: 'Tìm sàn…',
    href: (id) => `${ADMIN_ROUTES.tenants}/${id}`,
    linkLabel: 'Mở chi tiết sàn'
  },
  [Dim.TIER]: { label: 'Cấp đại lý', noun: 'cấp', search: 'Tìm cấp…' },
  [Dim.AGENT]: {
    label: 'Đại lý F1',
    noun: 'đại lý',
    search: 'Tìm đại lý…',
    href: () => ADMIN_ROUTES.agents,
    linkLabel: 'Mở bảng đại lý F1'
  },
  [Dim.SYMBOL]: { label: 'Symbol', noun: 'symbol', search: 'Tìm symbol…' },
  [Dim.COUNTRY]: { label: 'Quốc gia', noun: 'quốc gia', search: 'Tìm quốc gia…' },
  [Dim.CITY]: { label: 'Thành phố', noun: 'thành phố', search: 'Tìm thành phố…' },
  [Dim.ACCOUNT]: { label: 'Loại tài khoản', noun: 'loại tài khoản', search: 'Tìm loại…' },
  [Dim.WD_SIZE]: { label: 'Lệnh rút', noun: 'mức rút', search: 'Tìm mức…' },
  [Dim.KIND]: { label: 'Loại hoa hồng', noun: 'loại', search: 'Tìm loại…' }
};

// Dimensions offered in the add-filter dialog (city is reachable from the breakdown)
export const FILTER_DIMS = [
  Dim.TENANT,
  Dim.TIER,
  Dim.AGENT,
  Dim.SYMBOL,
  Dim.COUNTRY,
  Dim.ACCOUNT,
  Dim.WD_SIZE,
  Dim.KIND
] as const;

// Measure used for option values in the filter dialog when the KPI does not apply
export const DIM_VALUE_MEASURE: Partial<Record<Dim, Measure>> = {
  [Dim.WD_SIZE]: Measure.WD_AMOUNT,
  [Dim.KIND]: Measure.COMMISSION
};

export const isClawbackOnly = (kinds: string[] | undefined): boolean =>
  !!kinds && kinds.length === 1 && kinds[0] === CommissionKind.CLAWBACK;

export const OVERVIEW_TITLE = 'Tổng quan nền tảng';
export const ALL_TENANTS_LABEL = 'Tất cả sàn';
export const CHART_PANEL_ID = 'overview-chart-panel';
export const BREAKDOWN_TOP = 5;
