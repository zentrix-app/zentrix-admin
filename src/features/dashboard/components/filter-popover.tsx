'use client';

import * as React from 'react';
import { Icons } from '@/components/icons';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { ZButton } from '@/components/zentrix/primitives';
import { Dim } from '@/features/analytics/api/types';
import { breakdown, visibleOptions } from '@/features/analytics/lib/engine';
import { type Filters, normalizeFilters, withoutDim } from '@/features/analytics/lib/filters';
import type { SavedViewId } from '@/features/analytics/saved-views';
import { cn } from '@/lib/utils';
import { DIM_META, DIM_VALUE_MEASURE, FILTER_DIMS } from '../constants';
import { EMPTY, formatMeasure } from '../format';
import type { OverviewModel } from '../hooks/use-overview-data';
import { kpiMeta } from '../kpi-meta';
import { optionLabel } from '../labels';
import { FilterOptionList, type FilterOptionRow } from './filter-option-list';
import { SavedViewLinks } from './saved-view-links';

interface FilterPopoverProps {
  model: OverviewModel;
  viewId: SavedViewId;
  onApply: (filters: Filters) => void;
}

const DIMS_OF_ONE_TENANT = FILTER_DIMS.filter((d) => d !== Dim.TENANT);

// "Bộ lọc" dialog: open a preset view, or pick a dimension, tick values and apply all at once
export function FilterPopover({ model, viewId, onApply }: FilterPopoverProps) {
  const [open, setOpen] = React.useState(false);
  const [chosenDim, setDim] = React.useState<Dim>();
  const [draft, setDraft] = React.useState<Filters>(model.query.filters);
  const { ds, query, cur, kpi } = model;
  const manyTenants = visibleOptions(ds, { ...query, filters: {} }, Dim.TENANT).length > 1;
  const dims = manyTenants ? FILTER_DIMS : DIMS_OF_ONE_TENANT;
  const dim = chosenDim && dims.some((d) => d === chosenDim) ? chosenDim : dims[0];

  const onOpenChange = (next: boolean) => {
    if (next) setDraft(model.query.filters);
    setOpen(next);
  };

  const rows = React.useMemo<FilterOptionRow[]>(() => {
    if (!open) return [];
    const measure = DIM_VALUE_MEASURE[dim] ?? kpiMeta(kpi, draft).measure;
    const q = { ...query, filters: withoutDim(draft, dim) };
    return breakdown(ds, q, dim, measure, cur).map(({ option, value }) => ({
      id: option.id,
      label: optionLabel(ds, dim, option, query.scope),
      display: value > 0 ? formatMeasure(value, measure) : EMPTY
    }));
  }, [open, dim, draft, ds, query, cur, kpi]);

  const toggle = (id: string) =>
    setDraft((prev) => {
      const ids = prev[dim] ?? [];
      return { ...prev, [dim]: ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id] };
    });

  const apply = () => {
    onApply(normalizeFilters(draft));
    setOpen(false);
  };

  return (
    <Popover open={open} onOpenChange={onOpenChange}>
      <PopoverTrigger asChild>
        <ZButton size='sm' aria-haspopup='dialog'>
          <Icons.adjustments />
          Bộ lọc
        </ZButton>
      </PopoverTrigger>
      <PopoverContent
        align='end'
        aria-label='Thêm bộ lọc'
        className='border-z-line bg-z-surface text-z-fg shadow-z-pop grid w-[460px] max-w-[calc(100vw-24px)] grid-cols-[150px_minmax(0,1fr)] rounded-[14px] p-0 max-[520px]:grid-cols-[112px_minmax(0,1fr)]'
      >
        <SavedViewLinks current={viewId} onNavigate={() => setOpen(false)} />
        <div className='border-z-line-soft border-r p-1.5'>
          <div className='text-z-muted px-2.5 py-1.5 text-[11px]'>Chiều</div>
          {dims.map((d) => {
            const count = draft[d]?.length ?? 0;
            return (
              <button
                key={d}
                type='button'
                aria-pressed={d === dim}
                onClick={() => setDim(d)}
                className={cn(
                  'text-z-fg hover:bg-z-hover flex h-9 pointer-coarse:h-11 w-full cursor-pointer items-center gap-2 rounded-[9px] border-0 bg-transparent px-2.5 text-left text-[13px]',
                  d === dim && 'bg-z-hover font-semibold'
                )}
              >
                <span className='min-w-0 flex-1 truncate'>{DIM_META[d].label}</span>
                {count > 0 && <span className='num text-z-primary-text text-[11px]'>{count}</span>}
              </button>
            );
          })}
        </div>
        <div className='flex min-w-0 flex-col gap-1 p-2'>
          <FilterOptionList
            key={dim}
            dim={dim}
            rows={rows}
            selected={draft[dim] ?? []}
            onToggle={toggle}
          />
          <p className='text-z-muted px-2.5 py-1.5 text-[11px]'>
            Nhiều giá trị trong một chiều là HOẶC, giữa các chiều là VÀ.
          </p>
          <div className='flex justify-end gap-2 px-1 pt-1.5 pb-1'>
            <ZButton size='sm' onClick={() => setOpen(false)}>
              Huỷ
            </ZButton>
            <ZButton size='sm' variant='primary' onClick={apply}>
              Áp dụng
            </ZButton>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}
