'use client';

import { Icons } from '@/components/icons';
import { HeaderActions } from '@/components/layout/header';
import { HeaderTools } from '@/components/layout/header-tools';
import { ZRangeSelect, Z_RANGE_LABEL } from '@/components/zentrix/range-select';
import { ZButton } from '@/components/zentrix/primitives';
import { AgentsTableState } from '../use-agents-table';
import { AgentsFilter } from './agents-filter';

interface AgentsHeaderProps {
  table: AgentsTableState;
  onExport: () => void;
}

// Replaces the breadcrumb header: title, filter, range and CSV
export function AgentsHeader({ table, onExport }: AgentsHeaderProps) {
  return (
    <>
      <div className='min-w-0'>
        <h1 className='m-0 text-xl font-bold tracking-[-0.01em]'>Đại lý F1</h1>
        {/* The range button is out of sight on phones */}
        <div className='text-z-muted truncate text-[11px] min-[760px]:hidden'>
          {Z_RANGE_LABEL[table.range]}
        </div>
      </div>
      <span className='flex-1' />
      <HeaderTools
        label='Bộ lọc, khoảng thời gian và xuất CSV'
        active={table.tenantFilter.length > 0}
      >
        {table.showTenant && (
          <AgentsFilter
            tenants={table.tenants}
            agents={table.scoped}
            value={table.tenantFilter}
            onApply={table.setTenantFilter}
          />
        )}
        <ZRangeSelect value={table.range} onValueChange={table.setRange} />
        <ZButton size='sm' onClick={onExport} disabled={!table.rows.length}>
          <Icons.zDownload /> CSV
        </ZButton>
      </HeaderTools>
      {/* The swapped header drops the default actions */}
      <HeaderActions />
    </>
  );
}
