import { ZRange } from '@/components/zentrix/range-select';
import { CommissionKind, Dim, Kpi, WdSize } from './api/types';
import type { Filters } from './lib/filters';
import { MetricsRange, type RangeSpec } from './lib/range';
import { SAVED_VIEWS, SavedViewId } from './saved-views';

export enum F1Tab {
  TOP = 'top',
  NEW = 'new'
}

// Everything the overview URL describes
export interface OverviewState {
  range: RangeSpec;
  kpi: Kpi;
  filters: Filters;
  f1: F1Tab;
}

const FROM_Z_RANGE: Record<ZRange, MetricsRange> = {
  [ZRange.DAYS_7]: MetricsRange.DAYS_7,
  [ZRange.DAYS_30]: MetricsRange.DAYS_30,
  [ZRange.DAYS_90]: MetricsRange.DAYS_90,
  [ZRange.MONTHS_6]: MetricsRange.DAYS_90,
  [ZRange.MONTHS_12]: MetricsRange.DAYS_90
};

type PresetBody = Omit<OverviewState, 'range'>;

const DEFAULT_BODY: PresetBody = { kpi: Kpi.COMMISSION, filters: {}, f1: F1Tab.TOP };

// Saved view → KPI, filters and F1 tab; the range comes from the sidebar entry
const PRESET_BODY: Record<SavedViewId, PresetBody> = {
  [SavedViewId.ALL]: DEFAULT_BODY,
  [SavedViewId.LARGE_WITHDRAWALS]: {
    ...DEFAULT_BODY,
    kpi: Kpi.WITHDRAWALS,
    filters: { [Dim.WD_SIZE]: [WdSize.LARGE] }
  },
  [SavedViewId.CLAWBACK_EXNESS]: {
    ...DEFAULT_BODY,
    filters: { [Dim.TENANT]: ['exness'], [Dim.KIND]: [CommissionKind.CLAWBACK] }
  },
  [SavedViewId.NEW_F1_SANB]: {
    ...DEFAULT_BODY,
    filters: { [Dim.TENANT]: ['sanb'] },
    f1: F1Tab.NEW
  },
  [SavedViewId.XAU_VN]: {
    ...DEFAULT_BODY,
    filters: { [Dim.SYMBOL]: ['XAUUSD'], [Dim.COUNTRY]: ['VN'] }
  }
};

const VIEW_IDS = new Set<string>(Object.values(SavedViewId));
export const isSavedViewId = (v: string | null): v is SavedViewId => !!v && VIEW_IDS.has(v);

export function viewPreset(id: SavedViewId): OverviewState {
  const view = SAVED_VIEWS.find((v) => v.id === id);
  const range = view ? FROM_Z_RANGE[view.range] : MetricsRange.DAYS_30;
  return { ...PRESET_BODY[id], range: { range } };
}
