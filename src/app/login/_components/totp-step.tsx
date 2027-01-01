'use client';

import * as React from 'react';
import { Icons } from '@/components/icons';
import { ZButton, zText } from '@/components/zentrix/primitives';
import { cn } from '@/lib/utils';
import { TOTP_LENGTH, TotpInput } from './totp-input';

const ERROR_ID = 'admin-login-error';
const CODE_ID = 'admin-totp';

interface TotpStepProps {
  email: string;
  isSubmitting: boolean;
  error?: string;
  /** Resolves to false when the login was refused. */
  onSubmit: (code: string) => Promise<boolean>;
  onBack: () => void;
}

export function TotpStep({ email, isSubmitting, error, onSubmit, onBack }: TotpStepProps) {
  const [code, setCode] = React.useState('');

  // On entering the step and after a refusal, when the disabled input is usable again
  React.useEffect(() => {
    if (!isSubmitting) document.getElementById(CODE_ID)?.focus();
  }, [isSubmitting]);

  const send = async (value: string) => {
    if (isSubmitting || value.length !== TOTP_LENGTH) return;
    // A refused code is never valid again, so the boxes start empty
    if (!(await onSubmit(value))) setCode('');
  };

  // The last digit sends the form
  const change = (value: string) => {
    setCode(value);
    void send(value);
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    void send(code);
  };

  return (
    <form onSubmit={submit} noValidate className='flex flex-col gap-4'>
      {error && (
        <div
          id={ERROR_ID}
          role='alert'
          className='border-z-down/30 bg-z-down-soft text-z-down-text flex items-start gap-2.5 rounded-xl border px-3.5 py-3 text-[13px]'
        >
          <Icons.alertCircle className='mt-px size-4 shrink-0' aria-hidden='true' />
          <span>{error}</span>
        </div>
      )}
      <div>
        <label htmlFor={CODE_ID} className={zText.label}>
          Mã xác thực 2FA
        </label>
        <TotpInput
          id={CODE_ID}
          value={code}
          onChange={change}
          invalid={!!error}
          describedBy={error ? ERROR_ID : undefined}
          disabled={isSubmitting}
        />
      </div>
      <ZButton
        type='submit'
        variant='primary'
        size='lg'
        disabled={isSubmitting || code.length !== TOTP_LENGTH}
        aria-busy={isSubmitting || undefined}
        className='mt-1 h-12 w-full text-[15px] font-semibold'
      >
        {isSubmitting && <Icons.spinner className='size-4 animate-spin' aria-hidden='true' />}
        {isSubmitting ? 'Đang đăng nhập…' : 'Đăng nhập'}
      </ZButton>
      <p className='text-z-muted m-0 text-[13px] break-words'>
        Đang đăng nhập bằng {email}.{' '}
        <button
          type='button'
          onClick={onBack}
          disabled={isSubmitting}
          className={cn(zText.link, 'cursor-pointer border-0 bg-transparent p-0')}
        >
          Sửa email hoặc mật khẩu
        </button>
      </p>
    </form>
  );
}
