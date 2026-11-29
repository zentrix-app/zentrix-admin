import { downloadCsv } from '@/lib/csv';
import { BillingKpi, type BillingSeries } from './kpi-series';

const SERIES_CSV_HEADER = [
  'Tháng',
  'Phí gói (USD)',
  'Chia sẻ doanh thu (USD)',
  'MRR (USD)',
  'Sàn trả phí',
  'Quá hạn (USD)',
  'Dùng thử'
];

// Monthly billing figures for the selected range as CSV
export function exportBillingSeries(series: BillingSeries, asOf: string): void {
  const { single } = series;
  downloadCsv(
    `zentrix-billing-${asOf}.csv`,
    SERIES_CSV_HEADER,
    series.mrr.map((p, i) => [
      p.month,
      p.subscriptionUsd,
      p.revenueShareUsd,
      p.totalUsd,
      single[BillingKpi.PAYING][i]?.value,
      single[BillingKpi.OVERDUE][i]?.value,
      single[BillingKpi.TRIALS][i]?.value
    ])
  );
}
