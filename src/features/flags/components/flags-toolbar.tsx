'use client';

import { Icons } from '@/components/icons';
import { ZSegmented, zFieldClass } from '@/components/zentrix/primitives';
import { cn } from '@/lib/utils';
import { TYPE_FILTER_OPTIONS, type FlagTypeFilter } from '../constants';

interface FlagsToolbarProps {
  search: string;
  onSearch: (value: string) => void;
  type: FlagTypeFilter;
  onType: (value: FlagTypeFilter) => void;
}

export function FlagsToolbar({ search, onSearch, type, onType }: FlagsToolbarProps) {
  return (
    <div className='flex flex-wrap items-center gap-3 px-6 pt-5 max-[760px]:px-4 max-[760px]:pt-4'>
      <div className='relative min-w-[220px] flex-1'>
        <Icons.zSearch
          aria-hidden='true'
          className='text-z-muted pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2'
        />
        <input
          type='search'
          aria-label='Tìm cờ tính năng'
          placeholder='Tìm theo key hoặc tên…'
          value={search}
          onChange={(e) => onSearch(e.target.value)}
          className={cn(zFieldClass, 'h-8 pl-9 text-[13px]')}
        />
      </div>
      <div className='max-w-full overflow-x-auto'>
        <ZSegmented
          ariaLabel='Lọc theo loại cờ'
          value={type}
          onValueChange={onType}
          options={TYPE_FILTER_OPTIONS}
        />
      </div>
    </div>
  );
}
