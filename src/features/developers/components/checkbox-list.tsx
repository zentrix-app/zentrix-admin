'use client';

import { Checkbox } from '@/components/ui/checkbox';

export interface CheckboxOption<T extends string> {
  value: T;
  label: string;
  hint?: string;
  mono?: boolean;
}

interface CheckboxListProps<T extends string> {
  idPrefix: string;
  legend: string;
  options: CheckboxOption<T>[];
  value: T[];
  onChange: (value: T[]) => void;
  error?: string;
}

const CHECK_CLASS =
  'border-z-line2 bg-z-surface data-[state=checked]:bg-z-primary data-[state=checked]:border-z-primary data-[state=checked]:text-z-on-primary mt-0.5';

export function CheckboxList<T extends string>({
  idPrefix,
  legend,
  options,
  value,
  onChange,
  error
}: CheckboxListProps<T>) {
  const toggle = (item: T, checked: boolean) =>
    onChange(checked ? [...value, item] : value.filter((v) => v !== item));

  return (
    <fieldset className='m-0 border-0 p-0' aria-invalid={!!error}>
      <legend className='mb-1.5 text-[13px] font-medium'>{legend}</legend>
      <div className='border-z-line divide-z-line-soft divide-y rounded-lg border'>
        {options.map((opt) => {
          const id = `${idPrefix}-${opt.value}`;
          return (
            <label key={opt.value} htmlFor={id} className='flex cursor-pointer gap-3 px-3 py-2.5'>
              <Checkbox
                id={id}
                checked={value.includes(opt.value)}
                onCheckedChange={(c) => toggle(opt.value, c === true)}
                className={CHECK_CLASS}
              />
              <span className='min-w-0'>
                <span className={opt.mono ? 'font-mono text-[12.5px]' : 'text-[13px] font-medium'}>
                  {opt.label}
                </span>
                {opt.hint && <span className='text-z-muted block text-[12px]'>{opt.hint}</span>}
              </span>
            </label>
          );
        })}
      </div>
      {error && <p className='text-z-down-text mt-1.5 mb-0 text-[12px]'>{error}</p>}
    </fieldset>
  );
}
