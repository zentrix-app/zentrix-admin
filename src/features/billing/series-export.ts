import { downloadCsv } from '@/lib/csv';
import { BillingKpi, type BillingSeries } from './kpi-series';

const SERIES_CSV_HEADER = [
  'Tháng',
  'Phí gói (USD)',
  'Chia sẻ doanh thu (USD)',
  'Doanh thu tháng (USD)',
  'Sàn trả phí',
  'Quá hạn (USD)'
];

// Monthly billing figures for the selected range as CSV
export function exportBillingSeries(series: BillingSeries, asOf: string): void {
  const { single } = series;
  downloadCsv(
    `zentrix-doanh-thu-${asOf}.csv`,
    SERIES_CSV_HEADER,
    series.mrr.map((p, i) => [
      p.month,
      p.subscriptionUsd,
      p.revenueShareUsd,
      p.totalUsd,
      single[BillingKpi.PAYING][i]?.value,
      single[BillingKpi.OVERDUE][i]?.value
    ])
  );
}
