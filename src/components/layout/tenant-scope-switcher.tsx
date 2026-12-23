'use client';

import { Icons } from '@/components/icons';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu';
import { ZTenantMark } from '@/components/zentrix/primitives';
import { useTenants } from '@/features/tenants/api/queries';
import { TenantStatus } from '@/features/tenants/api/types';
import { TenantsLoadNote } from '@/features/tenants/components/shared/tenants-load-note';
import { ALL_TENANTS, useTenantScope } from '@/features/tenants/tenant-scope';
import { hasFailed } from '@/lib/query-group';

const ALL_LABEL = 'Tất cả sàn';
const LOADING_LABEL = 'Đang tải…';
const FAILED_LABEL = 'Không tải được danh sách sàn';

function AllMark() {
  return (
    <span className='bg-z-primary-soft text-z-primary-text inline-flex size-7 shrink-0 items-center justify-center rounded-lg'>
      <Icons.zLayers size={15} />
    </span>
  );
}

export function TenantScopeSwitcher() {
  const { scope, setScope } = useTenantScope();
  // isPending (not isLoading) matches between the server render and hydration
  const query = useTenants();
  const { data: tenants = [], isPending } = query;
  const current = tenants.find((t) => t.code === scope);
  const running = tenants.filter((t) => t.status === TenantStatus.ACTIVE).length;
  const counted = hasFailed(query) ? FAILED_LABEL : `${tenants.length} sàn · ${running} đang chạy`;
  const summary = isPending ? LOADING_LABEL : counted;
  const sub = current ? current.code : summary;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type='button'
          aria-label='Đổi phạm vi sàn'
          className='border-z-line bg-z-sunken text-z-fg hover:border-z-line2 flex w-full cursor-pointer items-center gap-2.5 rounded-[14px] border px-2.5 py-2 text-left text-[13px]'
        >
          {current ? (
            <ZTenantMark initial={current.initial} tone={current.markTone} />
          ) : (
            <AllMark />
          )}
          <span className='min-w-0 flex-1'>
            <span className='block truncate font-semibold'>{current?.name ?? ALL_LABEL}</span>
            <span className='text-z-muted block truncate text-[11px]'>{sub}</span>
          </span>
          <Icons.chevronsUpDown className='text-z-muted size-4 shrink-0' />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align='start' className='w-64 rounded-xl p-2'>
        <DropdownMenuLabel className='text-z-muted text-[11px]'>Phạm vi dữ liệu</DropdownMenuLabel>
        <DropdownMenuItem className='gap-3 rounded-xl p-2.5' onSelect={() => setScope(ALL_TENANTS)}>
          <AllMark />
          <span className='flex-1 font-semibold'>{ALL_LABEL}</span>
          {scope === ALL_TENANTS && <Icons.check className='text-z-primary size-4' />}
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <TenantsLoadNote query={query} />
        {tenants.map((t) => (
          <DropdownMenuItem
            key={t.code}
            className='gap-3 rounded-xl p-2.5'
            onSelect={() => setScope(t.code)}
          >
            <ZTenantMark initial={t.initial} tone={t.markTone} />
            <span className='min-w-0 flex-1'>
              <span className='block truncate font-semibold'>{t.name}</span>
              <span className='text-z-muted block font-mono text-[11px]'>{t.code}</span>
            </span>
            {scope === t.code && <Icons.check className='text-z-primary size-4' />}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
