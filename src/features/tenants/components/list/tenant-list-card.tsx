'use client';

import * as React from 'react';
import { Icons } from '@/components/icons';
import { ZPagination, useClientPagination } from '@/components/zentrix/pagination';
import { ZCard, ZCardBody, ZSegmented } from '@/components/zentrix/primitives';
import { TenantStatus, type TenantDto } from '../../api/types';
import { TenantTable } from './tenant-table';

enum TenantFilter {
  ALL = 'ALL',
  ACTIVE = 'ACTIVE',
  SETUP = 'SETUP',
  PAUSED = 'PAUSED'
}

const FILTER_META: Record<TenantFilter, { label: string; status: TenantStatus | null }> = {
  [TenantFilter.ALL]: { label: 'Tất cả', status: null },
  [TenantFilter.ACTIVE]: { label: 'Hoạt động', status: TenantStatus.ACTIVE },
  [TenantFilter.SETUP]: { label: 'Thiếu cấu hình', status: TenantStatus.SETUP },
  [TenantFilter.PAUSED]: { label: 'Tạm ngưng', status: TenantStatus.PAUSED }
};

const matches = (tenant: TenantDto, filter: TenantFilter, needle: string): boolean => {
  const status = FILTER_META[filter].status;
  const text = `${tenant.name} ${tenant.code} ${tenant.f0?.name ?? ''}`.toLowerCase();
  return (status === null || tenant.status === status) && (!needle || text.includes(needle));
};

function EmptyTenants() {
  return (
    <ZCard>
      <ZCardBody className='items-center gap-3 py-14 text-center'>
        <Icons.zLayers size={28} className='text-z-muted' />
        <div className='font-medium'>Chưa có sàn đối tác nào</div>
        <p className='text-z-muted m-0 max-w-[420px] text-[13px]'>
          Sàn được thêm sẽ xuất hiện ở đây.
        </p>
      </ZCardBody>
    </ZCard>
  );
}

export function TenantListCard({ tenants }: { tenants: TenantDto[] }) {
  const [filter, setFilter] = React.useState<TenantFilter>(TenantFilter.ALL);
  const [query, setQuery] = React.useState('');

  const needle = query.trim().toLowerCase();
  const visible = React.useMemo(
    () => tenants.filter((t) => matches(t, filter, needle)),
    [tenants, filter, needle]
  );
  const filterOptions = Object.values(TenantFilter).map((f) => ({
    value: f,
    label: FILTER_META[f].label,
    count: tenants.filter((t) => matches(t, f, '')).length
  }));
  const { pagedItems, pagination, setPage } = useClientPagination(
    visible,
    10,
    `${filter}|${needle}`
  );

  if (tenants.length === 0) return <EmptyTenants />;

  return (
    <ZCard aria-label='Danh sách sàn'>
      <div className='border-z-line flex flex-wrap items-center gap-2 border-b px-[18px] py-3.5'>
        <div className='relative max-w-[360px] min-w-0 flex-[1_1_240px]'>
          <Icons.zSearch
            size={18}
            aria-hidden='true'
            className='text-z-muted pointer-events-none absolute top-1/2 left-[13px] -translate-y-1/2'
          />
          <input
            type='search'
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder='Tên sàn, mã, F0'
            aria-label='Tìm sàn'
            className='border-z-line bg-z-surface text-z-fg placeholder:text-z-ph focus-visible:outline-z-primary h-10 w-full rounded-[12px] border pr-3.5 pl-10 text-sm focus-visible:outline-2'
          />
        </div>
        <span className='flex-1' />
        <div className='max-w-full overflow-x-auto'>
          <ZSegmented
            size='xs'
            ariaLabel='Trạng thái'
            value={filter}
            onValueChange={setFilter}
            options={filterOptions}
          />
        </div>
      </div>
      {visible.length ? (
        <>
          <TenantTable tenants={pagedItems} />
          <ZPagination pagination={pagination} onPageChange={setPage} />
        </>
      ) : (
        <p className='text-z-muted m-0 px-6 py-8 text-center text-[13px]'>
          Không có sàn phù hợp bộ lọc.
        </p>
      )}
    </ZCard>
  );
}
