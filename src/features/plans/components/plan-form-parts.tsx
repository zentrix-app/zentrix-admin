import * as React from 'react';
import { zFieldClass, zText } from '@/components/zentrix/primitives';
import { cn } from '@/lib/utils';

export const SECTION_LEGEND = 'text-z-fg mb-2 text-[13px] font-semibold';
export const CHECKBOX_CLASS =
  'border-z-line2 data-[state=checked]:bg-z-primary data-[state=checked]:border-z-primary data-[state=checked]:text-z-on-primary';

// Standard-schema issues arrive as objects with a message
export function firstError(errors: unknown[]): string | undefined {
  const first = errors[0];
  if (!first) return undefined;
  if (typeof first === 'string') return first;
  if (typeof first === 'object' && 'message' in first) return String(first.message);
  return undefined;
}

export function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className='text-z-down-text mt-1.5 text-[12px]'>
      {message}
    </p>
  );
}

interface NumberInputProps extends Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  'value' | 'onChange'
> {
  id: string;
  value: number | null;
  onValueChange: (value: number) => void;
  error?: string;
}

// Empty input maps to NaN so the schema reports a missing number
export function NumberInput({
  id,
  value,
  onValueChange,
  error,
  className,
  ...props
}: NumberInputProps) {
  const errorId = `${id}-error`;
  return (
    <>
      <input
        id={id}
        type='number'
        inputMode='decimal'
        value={value === null || Number.isNaN(value) ? '' : value}
        onChange={(e) => onValueChange(e.target.valueAsNumber)}
        aria-invalid={!!error}
        aria-describedby={error ? errorId : undefined}
        className={cn(
          zFieldClass,
          'num disabled:cursor-not-allowed disabled:opacity-60',
          className
        )}
        {...props}
      />
      <FieldError id={errorId} message={error} />
    </>
  );
}

export function FieldLabel({ htmlFor, children }: { htmlFor: string; children: React.ReactNode }) {
  return (
    <label htmlFor={htmlFor} className={zText.label}>
      {children}
    </label>
  );
}
