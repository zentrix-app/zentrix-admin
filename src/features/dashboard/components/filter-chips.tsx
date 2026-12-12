'use client';

import { Icons } from '@/components/icons';
import type { AnalyticsDataset, Dim } from '@/features/analytics/api/types';
import { type Filters, withoutDim } from '@/features/analytics/lib/filters';
import { DIM_META } from '../constants';
import { findOption, optionLabel } from '../labels';

interface FilterChipsProps {
  ds: AnalyticsDataset;
  filters: Filters;
  scope: string;
  onChange: (filters: Filters) => void;
}

// Active filters as removable chips: "Sàn là Exness ×"
export function FilterChips({ ds, filters, scope, onChange }: FilterChipsProps) {
  const entries = (Object.entries(filters) as [Dim, string[]][]).filter(([, ids]) => ids.length);
  if (!entries.length) return null;
  return (
    <div
      role='group'
      aria-label='Bộ lọc đang áp dụng'
      className='flex flex-wrap items-center gap-2'
    >
      {entries.map(([dim, ids]) => {
        const values = ids
          .map((id) => {
            const option = findOption(ds, dim, id);
            return option ? optionLabel(ds, dim, option, scope) : id;
          })
          .join(', ');
        return (
          <span
            key={dim}
            className='border-z-primary-line bg-z-primary-softer text-z-fg inline-flex h-[30px] max-w-full items-center gap-1.5 rounded-full border pr-1.5 pl-2.5 text-[12.5px]'
          >
            <span className='min-w-0 truncate'>
              <b className='font-semibold'>{DIM_META[dim].label}</b> là {values}
            </span>
            <button
              type='button'
              aria-label={`Bỏ lọc ${DIM_META[dim].label}`}
              onClick={() => onChange(withoutDim(filters, dim))}
              className='text-z-muted hover:text-z-fg inline-flex size-5 shrink-0 cursor-pointer items-center justify-center rounded-full border-0 bg-transparent'
            >
              <Icons.close className='size-3.5' />
            </button>
          </span>
        );
      })}
      <button
        type='button'
        onClick={() => onChange({})}
        className='text-z-primary-text hover:text-z-fg cursor-pointer border-0 bg-transparent px-1 text-[12px] font-semibold'
      >
        Xoá tất cả
      </button>
    </div>
  );
}
