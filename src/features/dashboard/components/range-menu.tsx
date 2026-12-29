'use client';

import * as React from 'react';
import { Icons } from '@/components/icons';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu';
import { ZButton } from '@/components/zentrix/primitives';
import {
  MetricsRange,
  PRESET_RANGES,
  RANGE_LABEL,
  type RangeSpec,
  type RangeWindow
} from '@/features/analytics/lib/range';
import { cn } from '@/lib/utils';
import { CustomRangeDialog } from './custom-range-dialog';

// Canvas .menu / .mi styling
export const MENU_CLASS =
  'border-z-line bg-z-surface text-z-fg shadow-z-pop min-w-[220px] rounded-[14px] border p-1.5';
export const MENU_ITEM_CLASS =
  'text-z-fg focus:bg-z-hover data-[highlighted]:bg-z-hover flex h-9 pointer-coarse:h-11 cursor-pointer items-center gap-2.5 rounded-[9px] px-2.5 text-[13px]';

interface RangeMenuProps {
  value: RangeSpec;
  win: RangeWindow;
  minDate: string;
  maxDate: string;
  onChange: (spec: RangeSpec) => void;
}

// Date range button: presets plus a custom range dialog
export function RangeMenu({ value, win, minDate, maxDate, onChange }: RangeMenuProps) {
  const [customOpen, setCustomOpen] = React.useState(false);
  return (
    <>
      <DropdownMenu modal={false}>
        <DropdownMenuTrigger asChild>
          <ZButton size='sm' aria-label={`Khoảng thời gian: ${win.label}`}>
            <Icons.calendar />
            {win.label}
            <Icons.zChevronDown className='size-3!' />
          </ZButton>
        </DropdownMenuTrigger>
        <DropdownMenuContent align='end' aria-label='Khoảng thời gian' className={MENU_CLASS}>
          {PRESET_RANGES.map((range) => {
            const on = value.range === range;
            return (
              <DropdownMenuItem
                key={range}
                role='menuitemradio'
                aria-checked={on}
                onSelect={() => onChange({ range })}
                className={cn(MENU_ITEM_CLASS, on && 'bg-z-hover')}
              >
                <span className='text-z-primary flex w-4 justify-center'>
                  {on && <Icons.zCheck className='size-3.5' />}
                </span>
                {RANGE_LABEL[range]}
              </DropdownMenuItem>
            );
          })}
          <DropdownMenuSeparator className='bg-z-line-soft mx-0 my-1.5' />
          <DropdownMenuItem
            role='menuitemradio'
            aria-checked={value.range === MetricsRange.CUSTOM}
            onSelect={() => setCustomOpen(true)}
            className={cn(MENU_ITEM_CLASS, value.range === MetricsRange.CUSTOM && 'bg-z-hover')}
          >
            <Icons.calendar className='text-z-muted size-4' />
            Tuỳ chọn khoảng ngày…
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <CustomRangeDialog
        open={customOpen}
        onOpenChange={setCustomOpen}
        initialFrom={win.from}
        initialTo={win.to}
        minDate={minDate}
        maxDate={maxDate}
        onApply={(from, to) => onChange({ range: MetricsRange.CUSTOM, from, to })}
      />
    </>
  );
}
