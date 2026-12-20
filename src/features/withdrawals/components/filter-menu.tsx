'use client';

import * as React from 'react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu';
import { ZButton } from '@/components/zentrix/primitives';
import { ALL_FILTER } from '../constants';

export interface FilterOption {
  value: string;
  label: string;
}

interface FilterMenuProps {
  icon: React.ReactNode;
  label: string;
  value: string;
  options: FilterOption[];
  onChange: (value: string) => void;
}

const ALL_LABEL = 'Tất cả';

// "Sàn: Tất cả" style single-choice filter button
export function FilterMenu({ icon, label, value, options, onChange }: FilterMenuProps) {
  const current = options.find((o) => o.value === value)?.label ?? ALL_LABEL;
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <ZButton size='sm'>
          {icon}
          {label}: {current}
        </ZButton>
      </DropdownMenuTrigger>
      <DropdownMenuContent align='start' className='min-w-44'>
        <DropdownMenuRadioGroup value={value} onValueChange={onChange}>
          <DropdownMenuRadioItem value={ALL_FILTER}>{ALL_LABEL}</DropdownMenuRadioItem>
          {options.map((option) => (
            <DropdownMenuRadioItem key={option.value} value={option.value}>
              {option.label}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
