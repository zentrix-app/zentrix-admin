'use client';

import { Icons } from '@/components/icons';
import { ZPagination, useClientPagination } from '@/components/zentrix/pagination';
import { ZButton, ZCard, ZTabs } from '@/components/zentrix/primitives';
import {
  ALL_FILTER,
  COUNTED_TABS,
  EMPTY_COPY,
  FILTERED_EMPTY_COPY,
  TAB_LABEL,
  TAB_ORDER
} from '../constants';
import type { useWithdrawalFilters } from '../hooks/use-withdrawal-filters';
import type { WithdrawalView } from '../types';
import type { FilterOption } from './filter-menu';
import { WithdrawalTable } from './withdrawal-table';
import { WithdrawalToolbar } from './withdrawal-toolbar';

interface WithdrawalListCardProps {
  filters: ReturnType<typeof useWithdrawalFilters>;
  tenantOptions: FilterOption[];
  showTenantFilter: boolean;
  now: Date;
  loading: boolean;
  activeId?: string;
  onActivate: (id: string) => void;
  // Read-only accounts cannot select rows to recheck
  canRecheck: boolean;
  checked: Set<string>;
  checkedCount: number;
  onToggle: (id: string) => void;
  onRecheck: () => void;
  rechecking: boolean;
}

// `.card.c8`: status tabs, search and filters, table, bulk bar
export function WithdrawalListCard({
  filters,
  tenantOptions,
  showTenantFilter,
  now,
  loading,
  activeId,
  onActivate,
  canRecheck,
  checked,
  checkedCount,
  onToggle,
  onRecheck,
  rechecking
}: WithdrawalListCardProps) {
  const tabItems = TAB_ORDER.map((tab) => ({
    value: tab,
    label: TAB_LABEL[tab],
    count: COUNTED_TABS.has(tab) && !loading ? filters.counts[tab] : undefined
  }));
  const filtered =
    filters.query.trim() !== '' || filters.tenant !== ALL_FILTER || filters.tier !== ALL_FILTER;
  const visible: WithdrawalView[] = loading ? [] : filters.visible;
  const resetKey = `${filters.tab}|${filters.query}|${filters.tenant}|${filters.tier}|${filters.scope}`;
  const { pagedItems, pagination, setPage } = useClientPagination(visible, 15, resetKey);

  return (
    <ZCard span={8} aria-label='Danh sách lệnh rút' className='overflow-hidden'>
      <ZTabs
        ariaLabel='Lọc trạng thái'
        items={tabItems}
        value={filters.tab}
        onChange={filters.setTab}
        className='px-4'
      />
      <WithdrawalToolbar
        query={filters.query}
        onQueryChange={filters.setQuery}
        tenant={filters.tenant}
        tenantOptions={tenantOptions}
        onTenantChange={filters.setTenant}
        showTenantFilter={showTenantFilter}
        tier={filters.tier}
        onTierChange={filters.setTier}
      />
      <WithdrawalTable
        rows={pagedItems}
        now={now}
        loading={loading}
        emptyCopy={filtered ? FILTERED_EMPTY_COPY : EMPTY_COPY[filters.tab]}
        activeId={activeId}
        onActivate={onActivate}
        checked={checked}
        onToggle={canRecheck ? onToggle : undefined}
      />
      <ZPagination pagination={pagination} onPageChange={setPage} />
      {canRecheck && (
        <div className='border-z-line flex flex-wrap items-center gap-2.5 border-t px-5 py-3 text-[12px] max-[760px]:px-4'>
          <span className='text-z-muted'>Chọn nhiều để</span>
          <ZButton size='sm' onClick={onRecheck} disabled={checkedCount === 0 || rechecking}>
            {rechecking ? <Icons.spinner className='animate-spin' /> : <Icons.zTrades />}
            Kiểm tra lại trên chain
            {checkedCount > 0 && ` (${checkedCount})`}
          </ZButton>
          <span className='text-z-muted text-[11px]'>Hoàn tiền chỉ làm từng lệnh</span>
        </div>
      )}
    </ZCard>
  );
}
