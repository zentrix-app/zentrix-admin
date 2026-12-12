'use client';

import * as React from 'react';
import type { ZKpiItem } from '@/components/zentrix/primitives';
import type { AnalyticsDataset, Kpi } from '@/features/analytics/api/types';
import { Measure } from '@/features/analytics/api/types';
import { dailyValues, type PeriodIndex, totalOf } from '@/features/analytics/lib/engine';
import type { AnalyticsQuery } from '@/features/analytics/lib/filters';
import { type RangeWindow, resolveRange } from '@/features/analytics/lib/range';
import type { OverviewState } from '@/features/analytics/view-presets';
import { formatAmount } from '@/lib/format-number';
import { KPI_ORDER } from '../constants';
import { buildDelta, formatMeasure } from '../format';
import { kpiMeta, upIsGood } from '../kpi-meta';

export interface ChartRow {
  date: string;
  prevDate: string;
  current: number;
  previous: number;
}

// Shared inputs for every card on the overview
export interface OverviewModel {
  ds: AnalyticsDataset;
  query: AnalyticsQuery;
  win: RangeWindow;
  cur: PeriodIndex;
  prev: PeriodIndex;
  kpi: Kpi;
}

export function useOverviewModel(
  ds: AnalyticsDataset,
  state: OverviewState,
  scope: string
): OverviewModel {
  return React.useMemo(() => {
    const win = resolveRange(ds.days, ds.asOf, state.range);
    return {
      ds,
      query: { filters: state.filters, scope },
      win,
      cur: { start: win.start, end: win.end },
      prev: { start: win.prevStart, end: win.start },
      kpi: state.kpi
    };
  }, [ds, state.range, state.filters, state.kpi, scope]);
}

export function useKpiItems(model: OverviewModel): ZKpiItem<Kpi>[] {
  return React.useMemo(() => {
    const { ds, query, cur, prev } = model;
    return KPI_ORDER.map((kpi) => {
      const meta = kpiMeta(kpi, query.filters);
      const value = totalOf(ds, query, meta.valueMeasure, cur);
      const current = totalOf(ds, query, meta.measure, cur);
      const previous = totalOf(ds, query, meta.measure, prev);
      const unit =
        meta.measure === Measure.WD_AMOUNT ? `· ${formatAmount(current, 0)} USDT` : meta.unit;
      return {
        key: kpi,
        label: meta.label,
        value: formatMeasure(value, meta.valueMeasure),
        unit,
        delta: buildDelta(current, previous, upIsGood(kpi, query.filters))
      };
    });
  }, [model]);
}

export function useChartRows(model: OverviewModel): ChartRow[] {
  return React.useMemo(() => {
    const { ds, query, cur, prev, win, kpi } = model;
    const measure = kpiMeta(kpi, query.filters).measure;
    const current = dailyValues(ds, query, measure, cur);
    const previous = dailyValues(ds, query, measure, prev);
    const offset = win.length - previous.length;
    return current.map((value, i) => ({
      date: ds.days[cur.start + i],
      prevDate: ds.days[prev.start + i - offset] ?? '',
      current: value,
      previous: previous[i - offset] ?? 0
    }));
  }, [model]);
}
