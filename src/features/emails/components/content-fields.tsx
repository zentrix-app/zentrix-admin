'use client';

import * as React from 'react';
import { zFieldClass, zText } from '@/components/zentrix/primitives';
import { ZTextField } from '@/components/zentrix/z-text-field';
import { cn } from '@/lib/utils';
import type { EmailVariable } from '../api/types';

interface ZTextAreaProps extends Omit<React.ComponentProps<'textarea'>, 'onChange'> {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  onValueChange: (value: string) => void;
}

const messageOf = (errors: unknown[]): string | undefined => {
  const first = errors[0];
  return first && typeof first === 'object' && 'message' in first
    ? String(first.message)
    : undefined;
};

function TextArea({ id, label, hint, error, onValueChange, ...props }: ZTextAreaProps) {
  return (
    <div>
      <label htmlFor={id} className={zText.label}>
        {label}
      </label>
      <textarea
        id={id}
        className={cn(zFieldClass, 'h-auto resize-y py-2.5')}
        onChange={(e) => onValueChange(e.target.value)}
        aria-invalid={!!error}
        aria-describedby={`${id}-note`}
        {...props}
      />
      <p
        id={`${id}-note`}
        className={cn('mt-1.5 mb-0 text-[11px]', error ? 'text-z-down-text' : 'text-z-muted')}
      >
        {error ?? hint}
      </p>
    </div>
  );
}

interface ContentFieldProps {
  id: string;
  value: string;
  errors: unknown[];
  disabled?: boolean;
  onValueChange: (value: string) => void;
}

export const SubjectField = (props: ContentFieldProps) => (
  <ZTextField label='Tiêu đề thư' hint='Dòng hiện trong hộp thư đến' {...props} />
);

export const TitleField = (props: ContentFieldProps) => (
  <ZTextField label='Tiêu đề lớn trong thư' {...props} />
);

export const BodyField = ({ errors, ...props }: ContentFieldProps) => (
  <TextArea
    label='Nội dung'
    rows={4}
    hint='Mỗi dòng là một đoạn. Khung mã và bảng chi tiết luôn được thêm tự động.'
    error={messageOf(errors)}
    {...props}
  />
);

export const NoteField = ({ errors, ...props }: ContentFieldProps) => (
  <TextArea
    label='Ghi chú cuối thư'
    rows={4}
    hint='Có thể để trống'
    error={messageOf(errors)}
    {...props}
  />
);

export function VariableList({ variables }: { variables: EmailVariable[] }) {
  return (
    <details className='text-[12px]'>
      <summary className='cursor-pointer font-semibold pointer-coarse:py-3.5'>
        Biến dùng được trong mẫu này
      </summary>
      <dl className='mt-2 mb-0 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5'>
        {variables.map((v) => (
          <React.Fragment key={v.name}>
            <dt className={zText.mono}>{`{{${v.name}}}`}</dt>
            <dd className='text-z-muted m-0'>{v.label}</dd>
          </React.Fragment>
        ))}
      </dl>
    </details>
  );
}
