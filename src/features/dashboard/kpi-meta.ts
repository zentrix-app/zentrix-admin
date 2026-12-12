import { Dim, Kpi } from '@/features/analytics/api/types';
import type { Filters } from '@/features/analytics/lib/filters';
import { CLAWBACK_META, isClawbackOnly, KPI_META, type KpiMeta } from './constants';

// KPI labels adapt when the commission filter narrows to clawbacks
export function kpiMeta(kpi: Kpi, filters: Filters): KpiMeta {
  const meta = KPI_META[kpi];
  return kpi === Kpi.COMMISSION && isClawbackOnly(filters[Dim.KIND])
    ? { ...meta, ...CLAWBACK_META }
    : meta;
}

// Rising clawbacks are bad news
export const upIsGood = (kpi: Kpi, filters: Filters): boolean =>
  !(kpi === Kpi.COMMISSION && isClawbackOnly(filters[Dim.KIND]));
