import * as React from 'react';
import { Icons } from '@/components/icons';
import { ZTrend, type ZDeltaValue, type ZKpiItem } from '@/components/zentrix/primitives';
import { formatAmount } from '@/lib/format-number';
import { cn } from '@/lib/utils';
import { MONEY_UNIT, TRIAL_WINDOW_DAYS } from '../constants';
import { BillingKpi, type BillingSeries, type KpiPoint } from '../kpi-series';
import type { BillingMetrics } from '../metrics';
import { formatDayMonth } from '../utils';

// Signed percent change with a trend icon, colored by direction (also used by the dashboard)
export function MrrDelta({ pct, against }: { pct: number; against: string }) {
  const up = pct >= 0;
  const Icon = up ? Icons.trendingUp : Icons.trendingDown;
  return (
    <span className='inline-flex items-center gap-1'>
      <span
        className={cn(
          'inline-flex items-center gap-0.5 font-semibold',
          up ? 'text-z-up-text' : 'text-z-down-text'
        )}
      >
        <Icon className='size-3.5' aria-hidden='true' />
        {up ? '+' : '−'}
        {Math.abs(pct).toFixed(1)}%
      </span>
      so với {against}
    </span>
  );
}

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
const money = (n: number) => formatAmount(n, 0);

export function buildKpiViews(
  m: BillingMetrics,
  series: BillingSeries,
  tenantName: (code: string) => string
): BillingKpiView[] {
  const pct = m.mrrDeltaPct;
  const mrrDelta: ZDeltaValue = {
    label: `${pct >= 0 ? '+' : '−'}${Math.abs(pct).toFixed(1)}% so với ${m.prevLabel}`,
    trend: trendOf(pct),
    positive: pct >= 0
  };
  const trials = series.single[BillingKpi.TRIALS];
  const trial = m.trialsEnding[0];
  const split = `${formatAmount(m.subscriptionMrrUsd)} gói + ${formatAmount(m.revenueShareUsd)} chia sẻ doanh thu / tháng`;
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
      note: m.pastDueCount ? `${m.pastDueCount} sàn quá hạn thanh toán` : 'Tất cả sàn đúng hạn'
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
    },
    {
      item: {
        key: BillingKpi.TRIALS,
        label: 'Dùng thử',
        value: trials[trials.length - 1]?.value ?? 0,
        delta: seriesDelta(trials, count, true)
      },
      note: trial
        ? `${m.trialsEnding.length} sắp chuyển đổi · ${tenantName(trial.subscription.tenantCode)} hết hạn ${formatDayMonth(trial.subscription.trialEndsAt ?? '')} · +${formatAmount(trial.potentialMrrUsd)} MRR`
        : `Không có sàn hết dùng thử trong ${TRIAL_WINDOW_DAYS} ngày tới`
    }
  ];
}
