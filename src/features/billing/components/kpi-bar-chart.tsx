'use client';

import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from 'recharts';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import type { ChartConfig } from '@/components/ui/chart';
import { formatAxis } from '@/features/dashboard/format';
import type { KpiPoint } from '../kpi-series';

const BAR_MAX = 40;
const BAR_RADIUS = 4;

export interface KpiBarChartProps {
  points: KpiPoint[];
  label: string;
  format: (value: number) => string;
}

function TooltipValue({ label, value }: { label: string; value: string }) {
  return (
    <div className='flex w-full items-center gap-2'>
      <span className='text-z-muted flex-1'>{label}</span>
      <span className='num text-z-fg font-medium'>{value}</span>
    </div>
  );
}

function tooltipLabel(_: unknown, payload: { payload?: KpiPoint }[]): string {
  const p = payload?.[0]?.payload;
  return p ? `${p.label}${p.partial ? ' (tạm tính)' : ''}` : '';
}

const tooltipRow = (label: string, format: KpiBarChartProps['format']) => (value: unknown) => (
  <TooltipValue label={label} value={format(Number(value))} />
);

// One monthly series as bars (count or USD)
export default function KpiBarChart({ points, label, format }: KpiBarChartProps) {
  const config = { value: { label, color: 'var(--z-data-1)' } } satisfies ChartConfig;
  return (
    <ChartContainer config={config} className='aspect-auto h-[240px] w-full'>
      <BarChart data={points} margin={{ top: 8, right: 4, left: 0, bottom: 0 }}>
        <CartesianGrid vertical={false} stroke='var(--z-line-soft)' />
        <XAxis dataKey='label' tickLine={false} axisLine={false} tickMargin={8} />
        <YAxis
          tickLine={false}
          axisLine={false}
          width={44}
          allowDecimals={false}
          tickFormatter={formatAxis}
        />
        <ChartTooltip
          cursor={{ fill: 'var(--z-hover)' }}
          content={
            <ChartTooltipContent
              className='bg-z-surface border-z-line text-z-fg'
              labelFormatter={tooltipLabel}
              formatter={tooltipRow(label, format)}
            />
          }
        />
        <Bar
          dataKey='value'
          fill='var(--color-value)'
          radius={[BAR_RADIUS, BAR_RADIUS, 0, 0]}
          maxBarSize={BAR_MAX}
        />
      </BarChart>
    </ChartContainer>
  );
}
