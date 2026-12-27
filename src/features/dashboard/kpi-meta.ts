import { CommissionKind, Dim, Kpi } from '@/features/analytics/api/types';
import { activeIds, type Filters, onlyKind } from '@/features/analytics/lib/filters';
import { BRANCH_TOTAL_LABEL, KIND_META, KPI_META, type KpiMeta } from './constants';

// KPI labels adapt when the commission filter leaves one kind
export function kpiMeta(kpi: Kpi, filters: Filters): KpiMeta {
  const meta = KPI_META[kpi];
  const kind = kpi === Kpi.COMMISSION ? onlyKind(filters) : undefined;
  return kind ? { ...meta, ...KIND_META[kind] } : meta;
}

// Commission beside an F1's name is their own cut plus the branch total, unless a tier filter already picks one part
export const showsOwnCut = (kpi: Kpi, filters: Filters): boolean =>
  kpi === Kpi.COMMISSION && !activeIds(filters, Dim.TIER);

// Value column of the F1 card
export function agentValueLabel(kpi: Kpi, filters: Filters): string {
  const { short } = kpiMeta(kpi, filters);
  if (kpi !== Kpi.COMMISSION) return short;
  const tiers = activeIds(filters, Dim.TIER);
  return tiers
    ? `${short} ${tiers.join(' + ')} trong nhánh`
    : `${short} F1 / ${BRANCH_TOTAL_LABEL}`;
}

// Rising clawbacks are bad news
export const upIsGood = (kpi: Kpi, filters: Filters): boolean =>
  !(kpi === Kpi.COMMISSION && onlyKind(filters) === CommissionKind.CLAWBACK);
