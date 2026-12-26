'use client';

import { ZSelect, type ZSelectProps } from './z-select';

// Radix Select cannot hold an empty value
const ANY = 'any';

interface ZFilterSelectProps<T extends string> extends Pick<
  ZSelectProps,
  'id' | 'ariaLabel' | 'className'
> {
  // Undefined means no filter, shown as anyLabel
  value?: T;
  anyLabel: string;
  options: { value: T; label: string }[];
  onValueChange: (value?: T) => void;
}

// Small select that narrows a list, with a first entry for "no filter"
export function ZFilterSelect<T extends string>({
  value,
  anyLabel,
  options,
  onValueChange,
  ...props
}: ZFilterSelectProps<T>) {
  return (
    <ZSelect
      {...props}
      size='sm'
      value={value ?? ANY}
      onValueChange={(v) => onValueChange(v === ANY ? undefined : (v as T))}
      options={[{ value: ANY, label: anyLabel }, ...options]}
    />
  );
}
