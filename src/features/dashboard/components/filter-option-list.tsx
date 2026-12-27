'use client';

import * as React from 'react';
import { Icons } from '@/components/icons';
import type { Dim } from '@/features/analytics/api/types';
import { cn } from '@/lib/utils';
import { DIM_META } from '../constants';

export interface FilterOptionRow {
  id: string;
  label: string;
  display: string;
}

interface FilterOptionListProps {
  dim: Dim;
  rows: FilterOptionRow[];
  selected: string[];
  onToggle: (id: string) => void;
}

// Searchable multi-select listbox (combobox input drives the active option); remount per dimension
export function FilterOptionList({ dim, rows, selected, onToggle }: FilterOptionListProps) {
  const listId = React.useId();
  const [query, setQuery] = React.useState('');
  const [active, setActive] = React.useState(0);
  const meta = DIM_META[dim];
  const shown = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? rows.filter((r) => r.label.toLowerCase().includes(q)) : rows;
  }, [rows, query]);

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      const step = e.key === 'ArrowDown' ? 1 : -1;
      setActive((i) => (shown.length ? (i + step + shown.length) % shown.length : 0));
    } else if (e.key === 'Enter' && shown[active]) {
      e.preventDefault();
      onToggle(shown[active].id);
    }
  };

  const optionId = (i: number) => `${listId}-o${i}`;
  return (
    <div className='flex min-w-0 flex-col gap-1'>
      <div className='relative'>
        <Icons.zSearch className='text-z-muted absolute top-1/2 left-2.5 size-4 -translate-y-1/2' />
        <input
          role='combobox'
          aria-expanded='true'
          aria-controls={listId}
          aria-activedescendant={shown[active] ? optionId(active) : undefined}
          aria-label={meta.search}
          placeholder={meta.search}
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setActive(0);
          }}
          onKeyDown={onKeyDown}
          className='border-z-line bg-z-surface text-z-fg placeholder:text-z-ph focus-visible:outline-z-primary h-[34px] w-full rounded-[10px] border pr-2.5 pl-8 text-[13px] focus-visible:outline-2'
        />
      </div>
      <div
        id={listId}
        role='listbox'
        aria-label={meta.label}
        aria-multiselectable='true'
        className='max-h-56 overflow-y-auto'
      >
        {shown.map((row, i) => {
          const checked = selected.includes(row.id);
          return (
            <div
              key={row.id}
              id={optionId(i)}
              role='option'
              aria-selected={checked}
              tabIndex={-1}
              onClick={() => onToggle(row.id)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onToggle(row.id);
                }
              }}
              onMouseEnter={() => setActive(i)}
              className={cn(
                'text-z-fg flex h-9 pointer-coarse:h-11 cursor-pointer items-center gap-2.5 rounded-[9px] px-2.5 text-[13px]',
                i === active && 'bg-z-hover'
              )}
            >
              <input
                type='checkbox'
                checked={checked}
                readOnly
                tabIndex={-1}
                aria-hidden='true'
                className='accent-z-primary pointer-events-none'
              />
              <span className='min-w-0 flex-1 truncate'>{row.label}</span>
              <span className='num text-z-muted text-[11px]'>{row.display}</span>
            </div>
          );
        })}
        {!shown.length && (
          <p className='text-z-muted px-2.5 py-3 text-[12px]'>Không có giá trị phù hợp.</p>
        )}
      </div>
    </div>
  );
}
