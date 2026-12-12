'use client';

import { ZPill, ZSegmented, type ZSegmentOption } from '@/components/zentrix/primitives';
import { MEMBER_FILTER_LABEL, MemberFilter, SEARCH_PLACEHOLDER } from '../constants';
import { SearchField } from './search-field';

interface MembersToolbarProps {
  query: string;
  onQueryChange: (query: string) => void;
  filter: MemberFilter;
  onFilterChange: (filter: MemberFilter) => void;
  unlinkedTotal: number;
}

function filterOptions(unlinkedTotal: number): ZSegmentOption<MemberFilter>[] {
  return Object.values(MemberFilter).map((value) => ({
    value,
    label:
      value === MemberFilter.UNLINKED && unlinkedTotal ? (
        <span className='inline-flex items-center gap-1.5'>
          {MEMBER_FILTER_LABEL[value]}
          <ZPill tone='warn' className='h-[18px] px-1.5 text-[10px]'>
            {unlinkedTotal}
          </ZPill>
        </span>
      ) : (
        MEMBER_FILTER_LABEL[value]
      )
  }));
}

export function MembersToolbar({
  query,
  onQueryChange,
  filter,
  onFilterChange,
  unlinkedTotal
}: MembersToolbarProps) {
  return (
    <div className='border-z-line flex flex-wrap items-center gap-2 border-b px-5 py-4 max-[760px]:px-4'>
      <SearchField
        value={query}
        onValueChange={onQueryChange}
        label='Tìm thành viên'
        placeholder={SEARCH_PLACEHOLDER}
        className='flex-[1_1_240px]'
      />
      <div className='max-w-full overflow-x-auto'>
        <ZSegmented
          ariaLabel='Cấp'
          value={filter}
          onValueChange={onFilterChange}
          options={filterOptions(unlinkedTotal)}
        />
      </div>
    </div>
  );
}
