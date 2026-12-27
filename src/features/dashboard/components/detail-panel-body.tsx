'use client';

import Link from 'next/link';
import { Icons } from '@/components/icons';
import { ZButton, ZDelta } from '@/components/zentrix/primitives';
import { cn } from '@/lib/utils';
import type { PanelData } from '../panel-data';
import { hasRowIcon, RowIcon } from './row-icon';
import { PanelSparkline } from './panel-sparkline';
import type { Dim } from '@/features/analytics/api/types';

interface DetailPanelBodyProps {
  data: PanelData;
  dim: Dim;
  subtitle: string;
  titleId: string;
  onFilter: () => void;
  // Omitted inside the Sheet, which brings its own close button
  onClose?: () => void;
}

export function DetailPanelBody({
  data,
  dim,
  subtitle,
  titleId,
  onFilter,
  onClose
}: DetailPanelBodyProps) {
  return (
    <>
      {/* In the Sheet, leave room for its built-in close button */}
      <div
        className={cn(
          'border-z-line-soft flex items-center gap-3 border-b px-[18px] py-4',
          !onClose && 'pr-12'
        )}
      >
        {hasRowIcon(dim) && <RowIcon dim={dim} option={data.option} size='lg' />}
        <div className='min-w-0 flex-1'>
          <div id={titleId} className='truncate font-bold'>
            {data.title}
          </div>
          <div className='text-z-muted text-[11px]'>{subtitle}</div>
        </div>
        {onClose && (
          <button
            type='button'
            aria-label='Đóng'
            onClick={onClose}
            className='text-z-muted hover:bg-z-hover hover:text-z-fg ml-auto inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-[10px] border-0 bg-transparent'
          >
            <Icons.close className='size-4' />
          </button>
        )}
      </div>
      <div className='flex flex-col gap-3.5 px-[18px] py-4'>
        <div>
          <div className='text-z-muted text-[11px]'>{data.headlineLabel}</div>
          <div className='flex flex-wrap items-baseline gap-2'>
            <span className='num text-[26px] font-bold tracking-[-0.02em]'>{data.headline}</span>
            {data.delta && <ZDelta delta={data.delta} className='text-[11px]' />}
          </div>
          <PanelSparkline values={data.spark} />
        </div>
        <div className='grid grid-cols-2 gap-2'>
          {data.stats.map((stat) => (
            <div key={stat.label} className='bg-z-sunken rounded-xl px-3 py-2.5'>
              <div className='text-z-muted text-[11px]'>{stat.label}</div>
              <div className={cn('num font-bold', stat.negative && 'text-z-down-text')}>
                {stat.value}
              </div>
            </div>
          ))}
        </div>
        {data.top.length > 0 && (
          <div>
            <div className='text-z-muted mb-1.5 text-[11px]'>{data.topTitle}</div>
            {data.top.map((row) => (
              <div
                key={row.key}
                className='relative flex h-[30px] items-center gap-2.5 rounded-lg px-2.5 text-[13px]'
              >
                <span
                  aria-hidden='true'
                  className='bg-z-primary-soft absolute inset-y-0 left-0 rounded-lg'
                  style={{ width: `${row.width}%` }}
                />
                <span className='relative min-w-0 flex-1 truncate'>{row.label}</span>
                <span className='num relative text-[11px] font-semibold'>{row.share}</span>
              </div>
            ))}
          </div>
        )}
      </div>
      <div className='border-z-line-soft bg-z-sunken mt-auto flex gap-2 border-t px-[18px] py-3'>
        <ZButton size='sm' variant='soft' className='flex-1' onClick={onFilter}>
          <Icons.adjustments />
          {data.filterLabel}
        </ZButton>
        {data.link && (
          <ZButton asChild size='sm' className='flex-1'>
            <Link href={data.link.href}>{data.link.label}</Link>
          </ZButton>
        )}
      </div>
    </>
  );
}
