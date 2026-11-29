import type { Measure } from '@/features/analytics/api/types';
import { formatWeekdayDate } from '@/features/analytics/lib/dates';
import { cn } from '@/lib/utils';
import { formatMeasure, formatPct, pctChange } from '../format';
import type { ChartRow } from '../hooks/use-overview-data';

interface TrendTooltipProps {
  active?: boolean;
  payload?: { payload?: ChartRow }[];
  measure: Measure;
  compare: boolean;
}

// "Thứ Năm 31/10 · Kỳ này / Kỳ trước · +17.5%"
export function TrendTooltip({ active, payload, measure, compare }: TrendTooltipProps) {
  const row = payload?.[0]?.payload;
  if (!active || !row) return null;
  const pct = pctChange(row.current, row.previous);
  return (
    <div className='bg-z-surface border-z-line shadow-z-pop text-z-fg w-[200px] rounded-xl border px-3 py-2.5 text-[12px]'>
      <div className='text-z-muted text-[11px]'>{formatWeekdayDate(row.date)}</div>
      <div className='mt-1.5 flex justify-between gap-2'>
        <span className='flex items-center gap-1.5'>
          <span aria-hidden='true' className='bg-z-primary h-0.5 w-2' />
          Kỳ này
        </span>
        <b className='num'>{formatMeasure(row.current, measure)}</b>
      </div>
      {compare && (
        <>
          <div className='text-z-muted mt-0.5 flex justify-between gap-2'>
            <span className='flex items-center gap-1.5'>
              <span aria-hidden='true' className='border-z-muted w-2 border-t-2 border-dashed' />
              Kỳ trước
            </span>
            <span className='num'>{formatMeasure(row.previous, measure)}</span>
          </div>
          <div
            className={cn(
              'num mt-1.5 text-[11px]',
              pct === null ? 'text-z-muted' : pct >= 0 ? 'text-z-up-text' : 'text-z-down-text'
            )}
          >
            {formatPct(pct)}
          </div>
        </>
      )}
    </div>
  );
}
