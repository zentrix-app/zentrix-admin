import * as React from 'react';
import { zFieldClass, zText } from '@/components/zentrix/primitives';
import { cn } from '@/lib/utils';

interface ZDayFieldProps extends Omit<
  React.ComponentProps<'input'>,
  'type' | 'value' | 'onChange' | 'className'
> {
  id: string;
  label: string;
  // YYYY-MM-DD; undefined means no day is picked
  value?: string;
  onValueChange: (day?: string) => void;
}

// Labelled day input of a filter bar
export function ZDayField({ id, label, value, onValueChange, ...props }: ZDayFieldProps) {
  return (
    <div>
      <label htmlFor={id} className={zText.label}>
        {label}
      </label>
      <input
        {...props}
        id={id}
        type='date'
        value={value ?? ''}
        onChange={(e) => onValueChange(e.target.value || undefined)}
        className={cn(zFieldClass, 'h-8 w-[150px] text-[13px]')}
      />
    </div>
  );
}
