'use client';

import * as React from 'react';
import { useStore } from '@tanstack/react-form';
import { useFieldContext, useFormContext } from '@/components/ui/form-context';
import { zFieldClass } from '@/components/zentrix/primitives';
import { ZSwitch } from '@/components/zentrix/z-switch';
import { cn } from '@/lib/utils';
import { LABEL_CLASS } from './field-styles';

// First error message once the field was touched or the form submitted
function useVisibleError(): string | null {
  const field = useFieldContext();
  const form = useFormContext();
  const touched = useStore(field.store, (s) => s.meta.isTouched);
  const submitted = useStore(form.store, (s) => s.submissionAttempts > 0);
  if (!field.errors.length || (!touched && !submitted)) return null;
  const first = field.errors[0] as { message?: string } | string | undefined;
  return typeof first === 'string' ? first : (first?.message ?? null);
}

interface TenantTextFieldProps extends Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  'value' | 'onChange' | 'onBlur' | 'id'
> {
  label: string;
  hint?: React.ReactNode;
  mono?: boolean;
  // Warn state (border + hint) while the value is empty
  warnWhenEmpty?: React.ReactNode;
}

// Canvas `.lab` + `.field` + `.xs` hint, bound to the surrounding AppField
export function TenantTextField({
  label,
  hint,
  mono,
  warnWhenEmpty,
  className,
  ...props
}: TenantTextFieldProps) {
  const field = useFieldContext();
  const value = useStore(field.store, (s) => s.value) as string;
  const error = useVisibleError();
  const warn = !error && !!warnWhenEmpty && !value;
  const id = `tenant-${field.name}`;
  const note = error ?? (warn ? warnWhenEmpty : hint);
  return (
    <div>
      <label htmlFor={id} className={LABEL_CLASS}>
        {label}
      </label>
      <input
        id={id}
        value={value ?? ''}
        onChange={(e) => field.handleChange(e.target.value)}
        onBlur={field.handleBlur}
        aria-invalid={!!error}
        aria-describedby={note ? `${id}-note` : undefined}
        className={cn(
          zFieldClass,
          mono && 'font-mono text-[13px]',
          warn && 'border-z-warn',
          error && 'border-z-down',
          className
        )}
        {...props}
      />
      {note && (
        <div
          id={`${id}-note`}
          className={cn(
            'mt-1.5 text-[11px]',
            error ? 'text-z-down-text' : warn ? 'text-z-warn-text' : 'text-z-muted'
          )}
        >
          {note}
        </div>
      )}
    </div>
  );
}

// Canvas `label.sm` row with a `.sw` switch
export function TenantSwitchRow({ label, className }: { label: string; className?: string }) {
  const field = useFieldContext();
  const checked = useStore(field.store, (s) => s.value) as boolean;
  const id = `tenant-${field.name}`;
  return (
    <div className={cn('flex items-center gap-2.5 text-[12px]', className)}>
      <ZSwitch id={id} checked={checked} onCheckedChange={field.handleChange} />
      <label htmlFor={id} className='cursor-pointer'>
        {label}
      </label>
    </div>
  );
}
