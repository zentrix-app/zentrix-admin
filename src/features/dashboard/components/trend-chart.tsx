'use client';

import * as React from 'react';
import { Area, AreaChart, CartesianGrid, ReferenceArea, XAxis, YAxis } from 'recharts';
import { ChartContainer, ChartTooltip, type ChartConfig } from '@/components/ui/chart';
import type { Measure } from '@/features/analytics/api/types';
import { formatDayMonth } from '@/features/analytics/lib/dates';
import { formatAxis } from '../format';
import type { ChartRow } from '../hooks/use-overview-data';
import type { ZoomWindow } from '../hooks/use-chart-zoom';
import { TrendTooltip } from './trend-tooltip';

const CHART_CONFIG = {
  current: { label: 'Kỳ này', color: 'var(--z-primary)' },
  previous: { label: 'Kỳ trước', color: 'var(--z-muted)' }
} satisfies ChartConfig;

const DASH = '4 4';
const TICK_GAP = 28;
const Y_TICKS = 5;
const AXIS_WIDTH = 44;
const FILL_TOP = 0.18;

interface ChartMouseState {
  activeTooltipIndex?: number;
}

const indexOf = (state: ChartMouseState | null | undefined): number | null =>
  typeof state?.activeTooltipIndex === 'number' ? state.activeTooltipIndex : null;

export interface TrendChartProps {
  rows: ChartRow[];
  measure: Measure;
  compare: boolean;
  // Selection being dragged, relative to `rows`
  drag: ZoomWindow | null;
  onDragStart: (i: number) => void;
  onDragMove: (i: number) => void;
  onDragEnd: () => void;
}

// Daily area for the selected period with the previous period as a dashed line
export default function TrendChart({
  rows,
  measure,
  compare,
  drag,
  onDragStart,
  onDragMove,
  onDragEnd
}: TrendChartProps) {
  const gradientId = `trend-fill-${React.useId().replace(/:/g, '')}`;
  const dragFrom = drag ? rows[Math.min(...drag)]?.date : undefined;
  const dragTo = drag ? rows[Math.max(...drag)]?.date : undefined;

  return (
    <ChartContainer config={CHART_CONFIG} className='aspect-auto h-[276px] w-full select-none'>
      <AreaChart
        data={rows}
        // Right: half of the last day's label, which is centred on the edge of the plot
        margin={{ top: 8, right: 14, left: 0, bottom: 0 }}
        onMouseDown={(s: ChartMouseState) => {
          const i = indexOf(s);
          if (i !== null) onDragStart(i);
        }}
        onMouseMove={(s: ChartMouseState) => {
          const i = indexOf(s);
          if (i !== null && drag) onDragMove(i);
        }}
        onMouseUp={onDragEnd}
        onMouseLeave={() => drag && onDragEnd()}
      >
        <defs>
          <linearGradient id={gradientId} x1='0' y1='0' x2='0' y2='1'>
            <stop offset='0%' stopColor='var(--color-current)' stopOpacity={FILL_TOP} />
            <stop offset='100%' stopColor='var(--color-current)' stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid vertical={false} stroke='var(--z-line)' strokeDasharray={DASH} />
        <XAxis
          dataKey='date'
          tickLine={false}
          axisLine={{ stroke: 'var(--z-line)' }}
          tickMargin={8}
          minTickGap={TICK_GAP}
          tickFormatter={formatDayMonth}
          fontSize={11}
        />
        <YAxis
          tickLine={false}
          axisLine={false}
          width={AXIS_WIDTH}
          tickCount={Y_TICKS}
          tickFormatter={formatAxis}
          fontSize={11}
        />
        <ChartTooltip
          cursor={{ stroke: 'var(--z-line2)', strokeDasharray: DASH }}
          content={<TrendTooltip measure={measure} compare={compare} />}
        />
        {compare && (
          <Area
            type='monotone'
            dataKey='previous'
            stroke='var(--color-previous)'
            strokeDasharray={DASH}
            strokeWidth={1.5}
            fill='none'
            dot={false}
            activeDot={false}
            isAnimationActive={false}
          />
        )}
        <Area
          type='monotone'
          dataKey='current'
          stroke='var(--color-current)'
          strokeWidth={2}
          fill={`url(#${gradientId})`}
          dot={false}
          activeDot={{
            r: 5,
            fill: 'var(--z-surface)',
            stroke: 'var(--z-primary)',
            strokeWidth: 2.5
          }}
          isAnimationActive={false}
        />
        {dragFrom && dragTo && dragFrom !== dragTo && (
          <ReferenceArea
            x1={dragFrom}
            x2={dragTo}
            fill='var(--z-primary)'
            fillOpacity={0.08}
            stroke='var(--z-primary-line)'
          />
        )}
      </AreaChart>
    </ChartContainer>
  );
}
