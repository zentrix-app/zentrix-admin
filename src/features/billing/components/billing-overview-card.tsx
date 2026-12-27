'use client';

import * as React from 'react';
import dynamic from 'next/dynamic';
import { Skeleton } from '@/components/ui/skeleton';
import { ZCard, ZCardBody, ZKpiTabs } from '@/components/zentrix/primitives';
import { formatAmount } from '@/lib/format-number';
import { formatReportDay } from '@/lib/report-day';
import { MONEY_UNIT } from '../constants';
import { BillingKpi, type BillingSeries, type SingleKpi } from '../kpi-series';
import type { BillingMetrics } from '../metrics';
import { buildKpiViews } from './billing-kpis';
import { MRR_CHART_CONFIG, type MrrSeriesKey } from './mrr-chart-config';

// recharts is heavy; load it only on the client when the card mounts
const chartLoading = () => <Skeleton className='h-[240px] w-full rounded-xl' />;
const MrrChart = dynamic(() => import('./mrr-chart'), { ssr: false, loading: chartLoading });
const KpiBarChart = dynamic(() => import('./kpi-bar-chart'), {
  ssr: false,
  loading: chartLoading
});

const SERIES_KEYS = Object.keys(MRR_CHART_CONFIG) as MrrSeriesKey[];

const CHART_TITLE: Record<BillingKpi, string> = {
  [BillingKpi.MRR]: 'Doanh thu theo tháng',
  [BillingKpi.PAYING]: 'Sàn trả phí cuối tháng',
  [BillingKpi.OVERDUE]: 'Công nợ quá hạn cuối tháng (USD)'
};

const SINGLE_FORMAT: Record<SingleKpi, (n: number) => string> = {
  [BillingKpi.PAYING]: String,
  [BillingKpi.OVERDUE]: (n) => formatAmount(n, 0)
};

function Legend() {
  return (
    <ul className='text-z-muted flex flex-wrap gap-3 text-[12px]'>
      {SERIES_KEYS.map((key) => (
        <li key={key} className='flex items-center gap-1.5'>
          <span
            aria-hidden='true'
            className='size-2.5 rounded-[2px]'
            style={{ background: MRR_CHART_CONFIG[key].color }}
          />
          {MRR_CHART_CONFIG[key].label}
        </li>
      ))}
    </ul>
  );
}

interface BillingOverviewCardProps {
  metrics: BillingMetrics;
  series: BillingSeries;
  asOf: string;
  tenantName: (code: string) => string;
}

export function BillingOverviewCard({
  metrics,
  series,
  asOf,
  tenantName
}: BillingOverviewCardProps) {
  const [kpi, setKpi] = React.useState<BillingKpi>(BillingKpi.MRR);
  const views = buildKpiViews(metrics, series, tenantName);
  const note = views.find((v) => v.item.key === kpi)?.note;
  const last = series.mrr.at(-1);

  return (
    <ZCard span={12} aria-label='Tổng quan doanh thu'>
      <ZKpiTabs
        ariaLabel='Chọn chỉ số'
        items={views.map((v) => v.item)}
        value={kpi}
        onValueChange={setKpi}
        className='border-z-line border-b'
      />
      <ZCardBody className='pt-5'>
        <div className='mb-3 flex flex-wrap items-center justify-between gap-3'>
          <h2 className='m-0 text-[15px] font-semibold'>{CHART_TITLE[kpi]}</h2>
          {kpi === BillingKpi.MRR && <Legend />}
        </div>
        {kpi === BillingKpi.MRR ? (
          <MrrChart series={series.mrr} />
        ) : (
          <KpiBarChart
            points={series.single[kpi]}
            label={CHART_TITLE[kpi]}
            format={SINGLE_FORMAT[kpi]}
          />
        )}
        <table className='sr-only'>
          <caption>Doanh thu theo tháng ({MONEY_UNIT})</caption>
          <tbody>
            {series.mrr.map((p) => (
              <tr key={p.month}>
                <th scope='row'>{p.label}</th>
                <td>{formatAmount(p.totalUsd)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className='text-z-muted mt-2 text-[12px]'>
          {note}
          {last && ` · ${last.label} tạm tính đến ${formatReportDay(asOf)}`}
        </p>
      </ZCardBody>
    </ZCard>
  );
}
