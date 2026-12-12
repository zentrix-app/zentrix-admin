'use client';

import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from 'recharts';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import { formatAmount } from '@/lib/format-number';
import type { MrrPoint } from '../metrics';
import { MRR_CHART_CONFIG, type MrrSeriesKey as SeriesKey } from './mrr-chart-config';

const BAR_MAX = 40;
const BAR_RADIUS = 4;
const THOUSAND = 1000;

const axisTick = (value: number): string =>
  value >= THOUSAND ? `${formatAmount(value / THOUSAND, 1)}k` : String(value);

function TooltipRow({ name, value }: { name: SeriesKey; value: number }) {
  return (
    <div className='flex w-full items-center gap-2'>
      <span
        aria-hidden='true'
        className='size-2.5 shrink-0 rounded-[2px]'
        style={{ background: MRR_CHART_CONFIG[name].color }}
      />
      <span className='text-z-muted flex-1'>{MRR_CHART_CONFIG[name].label}</span>
      <span className='num text-z-fg font-medium'>{formatAmount(value)}</span>
    </div>
  );
}

const isSeriesKey = (key: unknown): key is SeriesKey =>
  typeof key === 'string' && key in MRR_CHART_CONFIG;

function tooltipLabel(_: unknown, payload: { payload?: MrrPoint }[]): string {
  const point = payload?.[0]?.payload;
  if (!point) return '';
  return `${point.label}${point.partial ? ' (tạm tính)' : ''} · ${formatAmount(point.totalUsd)} USD`;
}

const tooltipRow = (value: unknown, name: unknown) =>
  isSeriesKey(name) ? <TooltipRow name={name} value={Number(value)} /> : null;

// Stacked monthly MRR: plan fees plus revenue share
export default function MrrChart({ series }: { series: MrrPoint[] }) {
  return (
    <ChartContainer config={MRR_CHART_CONFIG} className='aspect-auto h-[240px] w-full'>
      <BarChart data={series} margin={{ top: 8, right: 4, left: 0, bottom: 0 }}>
        <CartesianGrid vertical={false} stroke='var(--z-line-soft)' />
        <XAxis dataKey='label' tickLine={false} axisLine={false} tickMargin={8} />
        <YAxis tickLine={false} axisLine={false} width={44} tickFormatter={axisTick} />
        <ChartTooltip
          cursor={{ fill: 'var(--z-hover)' }}
          content={
            <ChartTooltipContent
              className='bg-z-surface border-z-line text-z-fg'
              labelFormatter={tooltipLabel}
              formatter={tooltipRow}
            />
          }
        />
        <Bar
          dataKey='subscriptionUsd'
          stackId='mrr'
          fill='var(--color-subscriptionUsd)'
          maxBarSize={BAR_MAX}
        />
        <Bar
          dataKey='revenueShareUsd'
          stackId='mrr'
          fill='var(--color-revenueShareUsd)'
          radius={[BAR_RADIUS, BAR_RADIUS, 0, 0]}
          maxBarSize={BAR_MAX}
        />
      </BarChart>
    </ChartContainer>
  );
}
