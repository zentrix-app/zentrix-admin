import type { ZDeltaValue } from '@/components/zentrix/primitives';
import { Dim, type DimOption, Kpi, Measure, Tier } from '@/features/analytics/api/types';
import { breakdown, dailyValues, totalOf } from '@/features/analytics/lib/engine';
import { activeIds, narrow } from '@/features/analytics/lib/filters';
import { formatSigned } from '@/lib/format-number';
import type { PanelTarget } from './breakdown-items';
import { BRANCH_TOTAL_LABEL, DIM_META, MEASURE_LABEL } from './constants';
import { buildDelta, formatMeasure, shareLabel } from './format';
import type { OverviewModel } from './hooks/use-overview-data';
import { kpiMeta, showsOwnCut } from './kpi-meta';
import { findOption, optionLabel } from './labels';

const STAT_MEASURES = [
  Measure.COMMISSION,
  Measure.LOT,
  Measure.TRADES,
  Measure.CLAWBACK,
  Measure.MEMBER_TOTAL
];
const STAT_COUNT = 4;
const TOP_COUNT = 3;

export interface PanelStat {
  label: string;
  value: string;
  negative?: boolean;
}

export interface PanelData {
  option: DimOption;
  title: string;
  headlineLabel: string;
  headline: string;
  delta?: ZDeltaValue;
  spark: number[];
  stats: PanelStat[];
  topTitle: string;
  top: { key: string; label: string; share: string; width: number }[];
  filterLabel: string;
  link?: { href: string; label: string };
}

// Detail of one breakdown row under the current filters
export function computePanel(model: OverviewModel, target: PanelTarget): PanelData | null {
  const { ds, query, cur, prev } = model;
  const option = findOption(ds, target.dim, target.id);
  if (!option) return null;
  const filters = narrow(query.filters, target.dim, target.id) ?? {
    ...query.filters,
    [target.dim]: [target.id]
  };
  const q = { ...query, filters };
  const meta = kpiMeta(model.kpi, query.filters);
  const isAgent = target.dim === Dim.AGENT;
  const ownCut = isAgent && showsOwnCut(model.kpi, query.filters);
  // The headline of an F1 is their own commission, as on the Agents page; the stats below cover the branch
  const main = ownCut ? { ...q, filters: { ...filters, [Dim.TIER]: [Tier.F1] } } : q;
  const current = totalOf(ds, main, meta.measure, cur);
  const delta = buildDelta(current, totalOf(ds, main, meta.measure, prev));
  const title = optionLabel(ds, target.dim, option, query.scope);

  const wholeBranch = isAgent && !activeIds(query.filters, Dim.TIER);
  const statLabel = (m: Measure): string => {
    const label =
      m === Measure.COMMISSION ? kpiMeta(Kpi.COMMISSION, query.filters).label : MEASURE_LABEL[m];
    const isMoney = m === Measure.COMMISSION || m === Measure.CLAWBACK;
    return wholeBranch && isMoney ? `${label} ${BRANCH_TOTAL_LABEL}` : label;
  };
  const stats = STAT_MEASURES.filter((m) => ownCut || m !== meta.measure)
    .slice(0, STAT_COUNT)
    .map((m) => {
      const value = totalOf(ds, q, m, cur);
      return m === Measure.CLAWBACK
        ? { label: statLabel(m), value: formatSigned(-value), negative: value > 0 }
        : { label: statLabel(m), value: formatMeasure(value, m) };
    });

  const topDim = target.dim === Dim.SYMBOL ? Dim.TENANT : Dim.SYMBOL;
  const rows = breakdown(ds, main, topDim, meta.measure, cur).filter((r) => r.value > 0);
  const total = rows.reduce((a, r) => a + r.value, 0);
  const max = rows[0]?.value ?? 0;
  const dimMeta = DIM_META[target.dim];

  return {
    option,
    title,
    headlineLabel: ownCut ? `${meta.label} của F1` : meta.label,
    headline: formatMeasure(current, meta.measure),
    delta: delta && { ...delta, hint: delta.hint?.split(' ')[0] },
    spark: dailyValues(ds, main, meta.measure, cur),
    stats,
    topTitle: topDim === Dim.TENANT ? `Sàn hàng đầu với ${title}` : `Cặp hàng đầu trên ${title}`,
    top: rows.slice(0, TOP_COUNT).map((r) => ({
      key: r.option.id,
      label: r.option.label,
      share: shareLabel(r.value, total),
      width: max ? (r.value / max) * 100 : 0
    })),
    filterLabel: `Lọc theo ${dimMeta.noun} này`,
    link:
      dimMeta.href && dimMeta.linkLabel
        ? { href: dimMeta.href(target.id), label: dimMeta.linkLabel }
        : undefined
  };
}
