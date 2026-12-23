import * as React from 'react';
import { cn } from '@/lib/utils';
import { zFieldClass, zText } from './primitives';

interface ZTextFieldProps extends Omit<React.ComponentProps<'input'>, 'onChange'> {
  id: string;
  label: string;
  hint?: string;
  // Raw TanStack Form errors; the first one is shown
  errors?: unknown[];
  onValueChange: (value: string) => void;
}

function messageOf(error: unknown): string | undefined {
  if (typeof error === 'string') return error;
  if (error && typeof error === 'object' && 'message' in error) return String(error.message);
  return undefined;
}

// Labelled input with its hint and validation message
export function ZTextField(props: ZTextFieldProps) {
  const { id, label, hint, errors, onValueChange, className, ...input } = props;
  const error = messageOf(errors?.[0]);
  const noteId = `${id}-note`;
  return (
    <div>
      <label htmlFor={id} className={zText.label}>
        {label}
      </label>
      <input
        id={id}
        autoComplete='off'
        className={cn(zFieldClass, className)}
        onChange={(e) => onValueChange(e.target.value)}
        aria-invalid={!!error}
        aria-describedby={error || hint ? noteId : undefined}
        {...input}
      />
      {(error || hint) && (
        <p
          id={noteId}
          className={cn('mt-1.5 mb-0 text-[11px]', error ? 'text-z-down-text' : 'text-z-muted')}
        >
          {error ?? hint}
        </p>
      )}
    </div>
  );
}
