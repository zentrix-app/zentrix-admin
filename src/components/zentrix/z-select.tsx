'use client';

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import { zFieldClass } from '@/components/zentrix/primitives';
import { cn } from '@/lib/utils';

export interface ZSelectOption {
  value: string;
  label: string;
}

export interface ZSelectProps {
  id?: string;
  value: string;
  onValueChange: (value: string) => void;
  options: ZSelectOption[];
  ariaLabel?: string;
  // Shown while value is empty
  placeholder?: string;
  size?: 'md' | 'sm';
  className?: string;
}

const SIZE_CLASS = {
  md: 'data-[size=default]:h-9 pointer-coarse:data-[size=default]:h-11',
  sm: 'data-[size=default]:h-8 text-[13px] pointer-coarse:data-[size=default]:h-11'
} as const;

// Design `.field` styled select
export function ZSelect({
  id,
  value,
  onValueChange,
  options,
  ariaLabel,
  placeholder,
  size = 'md',
  className
}: ZSelectProps) {
  return (
    <Select value={value} onValueChange={onValueChange}>
      <SelectTrigger
        id={id}
        aria-label={ariaLabel}
        className={cn(zFieldClass, 'w-full shadow-none', SIZE_CLASS[size], className)}
      >
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent className='bg-z-surface border-z-line text-z-fg shadow-z-pop rounded-lg'>
        {options.map((opt) => (
          <SelectItem
            key={opt.value}
            value={opt.value}
            className='focus:bg-z-hover rounded-md text-[13px]'
          >
            {opt.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
