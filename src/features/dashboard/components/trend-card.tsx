'use client';

import * as React from 'react';
import dynamic from 'next/dynamic';
import { Skeleton } from '@/components/ui/skeleton';
import { ZCard } from '@/components/zentrix/primitives';
import { ZSwitch } from '@/components/zentrix/z-switch';
import { CommissionKind, Dim, Kpi, Measure } from '@/features/analytics/api/types';
import { formatSpan } from '@/features/analytics/lib/dates';
import { totalOf } from '@/features/analytics/lib/engine';
import { onlyKind } from '@/features/analytics/lib/filters';
import { CHART_PANEL_ID } from '../constants';
import { formatMeasure } from '../format';
import { useChartZoom } from '../hooks/use-chart-zoom';
import type { ChartRow, OverviewModel } from '../hooks/use-overview-data';
import { kpiMeta } from '../kpi-meta';

// recharts is heavy; load it on the client only
const TrendChart = dynamic(() => import('./trend-chart'), {
  ssr: false,
  loading: () => <Skeleton className='h-[276px] w-full rounded-xl' />
});

function Legend({ label, dashed }: { label: string; dashed?: boolean }) {
  return (
    <span
      className={dashed ? 'text-z-muted flex items-center gap-1.5' : 'flex items-center gap-1.5'}
    >
      <span
        aria-hidden='true'
        className={
          dashed ? 'border-z-muted w-3.5 border-t-2 border-dashed' : 'bg-z-primary h-0.5 w-3.5'
        }
      />
      {label}
    </span>
  );
}

// "Trước thu hồi 100.00 · thu hồi 10.00" under a net commission figure
function netParts({ ds, query, cur, kpi }: OverviewModel): string | null {
  if (kpi !== Kpi.COMMISSION || onlyKind(query.filters)) return null;
  const gross = { ...query, filters: { ...query.filters, [Dim.KIND]: [CommissionKind.PROCESSED] } };
  const [before, recalled] = [Measure.COMMISSION, Measure.CLAWBACK].map((m) =>
    formatMeasure(totalOf(ds, gross, m, cur), m)
  );
  return `Đã trừ thu hồi: trước thu hồi ${before} · thu hồi ${recalled} USD`;
}

interface TrendCardProps {
  model: OverviewModel;
  rows: ChartRow[];
}

export function TrendCard({ model, rows }: TrendCardProps) {
  const [compareOn, setCompare] = React.useState(true);
  const hasPrevious = React.useMemo(() => rows.some((r) => r.previous !== 0), [rows]);
  const compare = compareOn && hasPrevious;
  const compareId = React.useId();
  const meta = kpiMeta(model.kpi, model.query.filters);
  const parts = netParts(model);
  const zoom = useChartZoom(rows.length, `${model.kpi}:${model.win.from}`);
  const visible = React.useMemo(
    () => rows.slice(zoom.view[0], zoom.view[1] + 1),
    [rows, zoom.view]
  );
  const relDrag = zoom.drag
    ? ([zoom.drag[0] - zoom.view[0], zoom.drag[1] - zoom.view[0]] as [number, number])
    : null;
  const total = visible.reduce((a, r) => a + r.current, 0);
  const zoomSpan =
    zoom.zoom && visible.length ? formatSpan(visible[0].date, visible.at(-1)!.date) : null;

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.shiftKey && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
      e.preventDefault();
      zoom.pan(e.key === 'ArrowLeft' ? -1 : 1);
    } else if (e.key === 'Escape' && zoom.zoom) {
      zoom.reset();
    }
  };

  return (
    <ZCard id={CHART_PANEL_ID} role='tabpanel' aria-label={`Biểu đồ ${meta.label.toLowerCase()}`}>
      <div className='flex flex-wrap items-center justify-between gap-3 px-5 pt-4 max-[760px]:px-4'>
        <div className='flex flex-wrap items-center gap-4 text-[12px]'>
          <b>{meta.label} theo ngày</b>
          <Legend label={model.win.label} />
          {compare && <Legend label={model.win.prevLabel} dashed />}
        </div>
        <div className='flex flex-wrap items-center gap-3.5'>
          {zoomSpan && (
            <button
              type='button'
              onClick={zoom.reset}
              className='text-z-primary-text hover:text-z-fg cursor-pointer border-0 bg-transparent p-0 text-[11px] font-semibold'
            >
              {zoomSpan} · Đặt lại
            </button>
          )}
          {hasPrevious && (
            <label
              htmlFor={compareId}
              className='flex cursor-pointer items-center gap-2 text-[12px]'
            >
              <ZSwitch id={compareId} checked={compare} onCheckedChange={setCompare} />
              So sánh
            </label>
          )}
        </div>
      </div>
      <div className='px-5 pt-2 pb-4 max-[760px]:px-4'>
        {parts && <p className='num text-z-muted m-0 text-[11px]'>{parts}</p>}
        <div
          tabIndex={0}
          role='slider'
          aria-roledescription='biểu đồ'
          aria-valuemin={0}
          aria-valuemax={Math.max(0, rows.length - 1)}
          aria-valuenow={zoom.view[0]}
          aria-valuetext={zoomSpan ?? model.win.span}
          aria-label={`${meta.label} theo ngày. Kéo để phóng to, Shift + mũi tên để dịch khung, Esc để đặt lại.`}
          onKeyDown={onKeyDown}
          className='focus-visible:outline-z-primary mt-2 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4'
        >
          <TrendChart
            rows={visible}
            measure={meta.measure}
            compare={compare}
            drag={relDrag}
            onDragStart={zoom.start}
            onDragMove={zoom.move}
            onDragEnd={zoom.end}
          />
        </div>
        <p className='sr-only' aria-live='polite'>
          {meta.label} {zoomSpan ?? model.win.span}: {formatMeasure(total, meta.measure)}
        </p>
      </div>
    </ZCard>
  );
}
