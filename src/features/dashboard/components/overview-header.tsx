'use client';

import { Icons } from '@/components/icons';
import { PageHeaderSlot } from '@/components/layout/header-slot';
import { HeaderActions } from '@/components/layout/header';
import { HeaderTools } from '@/components/layout/header-tools';
import { ZButton } from '@/components/zentrix/primitives';
import type { Filters } from '@/features/analytics/lib/filters';
import type { SavedViewId } from '@/features/analytics/saved-views';
import { customMinDate, type RangeSpec } from '@/features/analytics/lib/range';
import { OVERVIEW_TITLE } from '../constants';
import type { OverviewModel } from '../hooks/use-overview-data';
import { FilterPopover } from './filter-popover';
import { RangeMenu } from './range-menu';

interface OverviewHeaderProps {
  model: OverviewModel;
  viewId: SavedViewId;
  range: RangeSpec;
  onRangeChange: (range: RangeSpec) => void;
  onFiltersChange: (filters: Filters) => void;
  onExport: () => void;
}

// Replaces the default header: title, then filter, range and CSV
export function OverviewHeader({
  model,
  viewId,
  range,
  onRangeChange,
  onFiltersChange,
  onExport
}: OverviewHeaderProps) {
  return (
    <PageHeaderSlot>
      <div className='min-w-0 flex-1'>
        <h1 className='m-0 truncate text-[20px] font-bold tracking-[-0.01em]'>{OVERVIEW_TITLE}</h1>
        {/* The range button is out of sight on phones */}
        <div className='text-z-muted truncate text-[11px] min-[760px]:hidden'>
          {model.win.label}
        </div>
      </div>
      <HeaderTools
        label='Bộ lọc, khoảng thời gian và xuất CSV'
        active={Object.keys(model.query.filters).length > 0}
      >
        <FilterPopover model={model} viewId={viewId} onApply={onFiltersChange} />
        <RangeMenu
          value={range}
          win={model.win}
          minDate={customMinDate(model.ds.days)}
          maxDate={model.ds.asOf}
          onChange={onRangeChange}
        />
        <ZButton size='sm' onClick={onExport}>
          <Icons.zDownload />
          CSV
        </ZButton>
      </HeaderTools>
      <HeaderActions />
    </PageHeaderSlot>
  );
}
