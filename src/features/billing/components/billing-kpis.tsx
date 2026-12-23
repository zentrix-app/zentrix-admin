import { ZTrend, type ZDeltaValue, type ZKpiItem } from '@/components/zentrix/primitives';
import { formatAmount } from '@/lib/format-number';
import { cn } from '@/lib/utils';
import { MONEY_UNIT } from '../constants';
import { BillingKpi, type BillingSeries, type KpiPoint } from '../kpi-series';
import type { BillingMetrics } from '../metrics';

const trendOf = (diff: number): ZTrend =>
  diff > 0 ? ZTrend.UP : diff < 0 ? ZTrend.DOWN : ZTrend.FLAT;

// Change between the last two points of a monthly series
function seriesDelta(
  points: KpiPoint[],
  format: (n: number) => string,
  goodWhenUp: boolean
): ZDeltaValue | undefined {
  const [prev, last] = points.slice(-2);
  if (!prev || !last) return undefined;
  const diff = last.value - prev.value;
  const sign = diff > 0 ? '+' : diff < 0 ? '−' : '';
  return {
    label: `${sign}${format(Math.abs(diff))} so với ${prev.label}`,
    trend: trendOf(diff),
    positive: goodWhenUp ? diff >= 0 : diff <= 0
  };
}

export interface BillingKpiView {
  item: ZKpiItem<BillingKpi>;
  // Context line shown under the chart when the KPI is selected
  note: string;
}

const count = (n: number) => String(n);
const money = (n: number) => formatAmount(n);

export function buildKpiViews(
  m: BillingMetrics,
  series: BillingSeries,
  tenantName: (code: string) => string
): BillingKpiView[] {
  const pct = m.mrrDeltaPct;
  const mrrDelta: ZDeltaValue | undefined =
    pct === undefined
      ? undefined
      : {
          label: `${pct > 0 ? '+' : pct < 0 ? '−' : ''}${Math.abs(pct).toFixed(1)}% so với ${m.prevLabel}`,
          trend: trendOf(pct),
          positive: pct >= 0
        };
  const split = `${formatAmount(m.subscriptionMrrUsd)} gói + ${formatAmount(m.revenueShareUsd)} chia sẻ doanh thu tháng này`;
  return [
    {
      item: {
        key: BillingKpi.MRR,
        label: 'MRR',
        value: formatAmount(m.mrrUsd),
        unit: MONEY_UNIT,
        delta: mrrDelta
      },
      note: split
    },
    {
      item: {
        key: BillingKpi.ARR,
        label: 'ARR',
        value: formatAmount(m.arrUsd),
        unit: MONEY_UNIT,
        delta: mrrDelta
      },
      note: `MRR hiện tại × 12 · ${split}`
    },
    {
      item: {
        key: BillingKpi.PAYING,
        label: 'Sàn trả phí',
        value: m.payingCount,
        delta: seriesDelta(series.single[BillingKpi.PAYING], count, true)
      },
      note: m.pastDueCount
        ? `${m.pastDueCount} sàn quá hạn thanh toán`
        : 'Không có sàn nào quá hạn thanh toán'
    },
    {
      item: {
        key: BillingKpi.OVERDUE,
        label: 'Quá hạn',
        value: (
          <span className={cn(m.overdueUsd > 0 && 'text-z-down-text')}>{money(m.overdueUsd)}</span>
        ),
        unit: MONEY_UNIT,
        delta: seriesDelta(series.single[BillingKpi.OVERDUE], money, false)
      },
      note: m.overdueInvoices.length
        ? `${m.overdueInvoices.length} hoá đơn · ${m.overdueInvoices.map((i) => tenantName(i.tenantCode)).join(', ')}`
        : 'Không có hoá đơn quá hạn'
    }
  ];
}
