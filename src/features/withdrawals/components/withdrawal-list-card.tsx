'use client';

import { Icons } from '@/components/icons';
import { ZPagination, useClientPagination } from '@/components/zentrix/pagination';
import { ZButton, ZCard, ZTabs, type ZSpan } from '@/components/zentrix/primitives';
import { formatAmount } from '@/lib/format-number';
import {
  ALL_FILTER,
  EMPTY_COPY,
  FILTERED_EMPTY_COPY,
  TAB_LABEL,
  TAB_ORDER,
  WORK_TABS
} from '../constants';
import type { useWithdrawalFilters } from '../hooks/use-withdrawal-filters';
import { WithdrawalTab, type WithdrawalView } from '../types';
import type { FilterOption } from './filter-menu';
import { WithdrawalTable } from './withdrawal-table';
import { WithdrawalToolbar } from './withdrawal-toolbar';

interface WithdrawalListCardProps {
  span: ZSpan;
  filters: ReturnType<typeof useWithdrawalFilters>;
  tenantOptions: FilterOption[];
  // Tenant filter and column
  showTenant: boolean;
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

// Status tabs with counts and sums, search and filters, table, bulk bar while rows are ticked
export function WithdrawalListCard({
  span,
  filters,
  tenantOptions,
  showTenant,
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
  const tabItems = TAB_ORDER.map((tab) => {
    const { count, amount } = filters.totals[tab];
    return {
      value: tab,
      label: TAB_LABEL[tab],
      count: loading ? undefined : count,
      quiet: !WORK_TABS.includes(tab),
      // Paid, waiting and refunded money together is no meaningful sum
      note: tab !== WithdrawalTab.ALL && amount > 0 ? formatAmount(amount) : undefined
    };
  });
  const filtered =
    filters.query.trim() !== '' || filters.tenant !== ALL_FILTER || filters.tier !== ALL_FILTER;
  const visible: WithdrawalView[] = loading ? [] : filters.visible;
  const resetKey = `${filters.tab}|${filters.query}|${filters.tenant}|${filters.tier}|${filters.scope}`;
  const { pagedItems, pagination, setPage } = useClientPagination(visible, 15, resetKey);

  return (
    <ZCard span={span} aria-label='Danh sách lệnh rút' className='self-start overflow-clip'>
      <ZTabs
        ariaLabel='Lọc trạng thái'
        items={tabItems}
        value={filters.tab}
        onChange={filters.setTab}
        className='px-2.5'
      />
      <WithdrawalToolbar
        query={filters.query}
        onQueryChange={filters.setQuery}
        tenant={filters.tenant}
        tenantOptions={tenantOptions}
        onTenantChange={filters.setTenant}
        showTenantFilter={showTenant}
        tier={filters.tier}
        onTierChange={filters.setTier}
      />
      <WithdrawalTable
        rows={pagedItems}
        showTenant={showTenant}
        now={now}
        loading={loading}
        emptyCopy={filtered ? FILTERED_EMPTY_COPY : EMPTY_COPY[filters.tab]}
        activeId={activeId}
        onActivate={onActivate}
        checked={checked}
        onToggle={canRecheck ? onToggle : undefined}
      />
      <ZPagination pagination={pagination} onPageChange={setPage} />
      {canRecheck && checkedCount > 0 && (
        // In sight whichever row was ticked, above the phone tab bar
        <div className='border-z-line bg-z-surface sticky bottom-0 z-10 flex flex-wrap items-center gap-2.5 border-t px-5 py-3 text-[12px] max-[900px]:bottom-[calc(56px+env(safe-area-inset-bottom))] max-[760px]:px-4'>
          <span>Đã chọn {checkedCount} lệnh</span>
          <ZButton size='sm' onClick={onRecheck} disabled={rechecking}>
            {rechecking ? <Icons.spinner className='animate-spin' /> : <Icons.zTrades />}
            Kiểm tra lại trên chain
          </ZButton>
          <span className='text-z-muted text-[11px]'>Hoàn tiền chỉ làm từng lệnh</span>
        </div>
      )}
    </ZCard>
  );
}
