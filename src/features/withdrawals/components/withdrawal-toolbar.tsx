'use client';

import { Icons } from '@/components/icons';
import { TIER_OPTIONS } from '../constants';
import { FilterMenu, type FilterOption } from './filter-menu';

interface WithdrawalToolbarProps {
  query: string;
  onQueryChange: (value: string) => void;
  tenant: string;
  tenantOptions: FilterOption[];
  onTenantChange: (value: string) => void;
  // Hidden when the sidebar already scopes the page to one tenant
  showTenantFilter: boolean;
  tier: string;
  onTierChange: (value: string) => void;
}

// Canvas `.search` input
const SEARCH_CLASS =
  'border-z-line bg-z-surface text-z-fg placeholder:text-z-ph focus-visible:outline-z-primary h-10 w-full rounded-xl border pr-3.5 pl-10 text-sm focus-visible:outline-2';

const TIER_FILTER_OPTIONS: FilterOption[] = TIER_OPTIONS.map((t) => ({ value: t, label: t }));

export function WithdrawalToolbar({
  query,
  onQueryChange,
  tenant,
  tenantOptions,
  onTenantChange,
  showTenantFilter,
  tier,
  onTierChange
}: WithdrawalToolbarProps) {
  return (
    <div className='flex flex-wrap items-center gap-2 px-5 py-3.5 max-[760px]:px-4'>
      <div className='relative min-w-0 flex-[1_1_220px]'>
        <Icons.zSearch
          aria-hidden='true'
          className='text-z-muted pointer-events-none absolute top-1/2 left-[13px] size-4 -translate-y-1/2'
        />
        <input
          type='search'
          aria-label='Tìm lệnh rút'
          placeholder='Mã lệnh, tên, ví, tx hash'
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          className={SEARCH_CLASS}
        />
      </div>
      {showTenantFilter && (
        <FilterMenu
          icon={<Icons.zGlobe />}
          label='Sàn'
          value={tenant}
          options={tenantOptions}
          onChange={onTenantChange}
        />
      )}
      <FilterMenu
        icon={<Icons.zUsers />}
        label='Cấp'
        value={tier}
        options={TIER_FILTER_OPTIONS}
        onChange={onTierChange}
      />
    </div>
  );
}
