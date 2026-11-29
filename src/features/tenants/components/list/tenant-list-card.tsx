'use client';

import * as React from 'react';
import Link from 'next/link';
import { Icons } from '@/components/icons';
import { ZButton, ZCard, ZCardBody, ZSegmented } from '@/components/zentrix/primitives';
import { ADMIN_ROUTES } from '@/config/admin-nav-config';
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
  [TenantFilter.SETUP]: { label: 'Thiết lập', status: TenantStatus.SETUP },
  [TenantFilter.PAUSED]: { label: 'Tạm ngưng', status: TenantStatus.PAUSED }
};

const FILTER_OPTIONS = Object.values(TenantFilter).map((f) => ({
  value: f,
  label: FILTER_META[f].label
}));

const matches = (tenant: TenantDto, filter: TenantFilter, needle: string): boolean => {
  const status = FILTER_META[filter].status;
  const text = `${tenant.name} ${tenant.code} ${tenant.domain}`.toLowerCase();
  return (status === null || tenant.status === status) && (!needle || text.includes(needle));
};

function EmptyTenants() {
  return (
    <ZCard>
      <ZCardBody className='items-center gap-3 py-14 text-center'>
        <Icons.zLayers size={28} className='text-z-muted' />
        <div className='font-medium'>Chưa có sàn đối tác nào</div>
        <ZButton asChild variant='primary' size='sm'>
          <Link href={ADMIN_ROUTES.tenantNew}>
            <Icons.add /> Thêm sàn
          </Link>
        </ZButton>
      </ZCardBody>
    </ZCard>
  );
}

export function TenantListCard({ tenants }: { tenants: TenantDto[] }) {
  const [filter, setFilter] = React.useState<TenantFilter>(TenantFilter.ALL);
  const [query, setQuery] = React.useState('');

  if (tenants.length === 0) return <EmptyTenants />;

  const needle = query.trim().toLowerCase();
  const visible = tenants.filter((t) => matches(t, filter, needle));

  return (
    <ZCard aria-label='Danh sách sàn'>
      <div className='border-z-line flex flex-wrap items-center gap-2 border-b px-[18px] py-3.5'>
        <div className='relative max-w-[360px] min-w-0 flex-[1_1_240px]'>
          <Icons.zSearch
            size={18}
            aria-hidden='true'
            className='text-z-muted pointer-events-none absolute top-[11px] left-[13px]'
          />
          <input
            type='search'
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder='Tên sàn, tên miền, mã'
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
            options={FILTER_OPTIONS}
          />
        </div>
      </div>
      {visible.length ? (
        <TenantTable tenants={visible} />
      ) : (
        <p className='text-z-muted m-0 px-6 py-8 text-center text-[13px]'>
          Không có sàn phù hợp bộ lọc.
        </p>
      )}
    </ZCard>
  );
}
