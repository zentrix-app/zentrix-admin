import { Kpi, Measure } from '@/features/analytics/api/types';
import { dailyValues } from '@/features/analytics/lib/engine';
import { downloadCsv } from '@/lib/csv';
import { MEASURE_LABEL } from './constants';
import type { OverviewModel } from './hooks/use-overview-data';
import { kpiMeta } from './kpi-meta';

const CSV_MEASURES = [
  Measure.COMMISSION,
  Measure.CLAWBACK,
  Measure.LOT,
  Measure.TRADES,
  Measure.NEW_MEMBERS,
  Measure.WD_COUNT,
  Measure.WD_AMOUNT
];
const CSV_DIGITS = 2;

// Daily series of every KPI for the selected period and filters
export function exportDailyCsv(model: OverviewModel): void {
  const { ds, query, cur, win } = model;
  const columns = CSV_MEASURES.map((m) => dailyValues(ds, query, m, cur));
  const header = [
    'Ngày',
    ...CSV_MEASURES.map((m) =>
      m === Measure.COMMISSION
        ? `${kpiMeta(Kpi.COMMISSION, query.filters).label} (USD)`
        : MEASURE_LABEL[m]
    )
  ];
  const rows = ds.days
    .slice(cur.start, cur.end)
    .map((day, i) => [day, ...columns.map((col) => Number(col[i].toFixed(CSV_DIGITS)))]);
  downloadCsv(`zentrix-tong-quan-${query.scope}-${win.from}-${win.to}.csv`, header, rows);
}
