'use client';

import { Icons } from '@/components/icons';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu';
import { ZButton } from './primitives';

export enum ZRange {
  DAYS_7 = '7d',
  DAYS_30 = '30d',
  DAYS_90 = '90d',
  MONTHS_6 = '6m',
  MONTHS_12 = '12m'
}

export const Z_RANGE_LABEL: Record<ZRange, string> = {
  [ZRange.DAYS_7]: '7 ngày qua',
  [ZRange.DAYS_30]: '30 ngày qua',
  [ZRange.DAYS_90]: '90 ngày qua',
  [ZRange.MONTHS_6]: '6 tháng qua',
  [ZRange.MONTHS_12]: '12 tháng qua'
};

export interface ZRangeSelectProps {
  value: ZRange;
  onValueChange: (value: ZRange) => void;
  options?: ZRange[];
}

// Date range button with preset periods (calendar icon + label + chevron)
export function ZRangeSelect({
  value,
  onValueChange,
  options = Object.values(ZRange)
}: ZRangeSelectProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <ZButton size='sm' aria-label={`Khoảng thời gian: ${Z_RANGE_LABEL[value]}`}>
          <Icons.calendar />
          {Z_RANGE_LABEL[value]}
          <Icons.chevronDown />
        </ZButton>
      </DropdownMenuTrigger>
      <DropdownMenuContent align='end' className='w-44 rounded-lg p-1'>
        <DropdownMenuRadioGroup value={value} onValueChange={(v) => onValueChange(v as ZRange)}>
          {options.map((opt) => (
            <DropdownMenuRadioItem key={opt} value={opt} className='rounded-md text-[13px]'>
              {Z_RANGE_LABEL[opt]}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
