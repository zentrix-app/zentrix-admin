'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { useQueryClient } from '@tanstack/react-query';
import { z } from 'zod';
import { Icons } from '@/components/icons';
import { ZButton, zFieldClass, zText, zTouchText } from '@/components/zentrix/primitives';
import { cn } from '@/lib/utils';
import { FieldError } from './field-error';
import { TotpInput } from './totp-input';

// auth-svc loginCodeDigits
const CODE_LENGTH = 8;
const RESEND_SECONDS = 60;
const SECOND_MS = 1000;
const CODE_ID = 'admin-code';
const HINT_ID = 'admin-code-hint';
const OFFLINE = 'Không kết nối được tới máy chủ xác thực';

const emailSchema = z
  .string()
  .trim()
  .min(1, 'Vui lòng nhập email')
  .email('Email không đúng định dạng');

async function post(action: string, body: object) {
  const res = await fetch(`/api/auth/${action}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  }).catch(() => null);
  const json = await res?.json().catch(() => null);
  if (!res?.ok || !json?.success) throw new Error(json?.error?.message || OFFLINE);
  return json.data;
}

export function CodeLoginForm() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [email, setEmail] = React.useState('');
  const [emailError, setEmailError] = React.useState<string>();
  // Set once a code was requested; the code only works together with it
  const [requestId, setRequestId] = React.useState<string>();
  const [code, setCode] = React.useState('');
  const [error, setError] = React.useState<string>();
  const [pending, setPending] = React.useState(false);
  const [wait, setWait] = React.useState(0);

  React.useEffect(() => {
    if (wait <= 0) return;
    const timer = setTimeout(() => setWait(wait - 1), SECOND_MS);
    return () => clearTimeout(timer);
  }, [wait]);

  // The button that had the focus now does something else, so move on to the code
  React.useEffect(() => {
    if (requestId) document.getElementById(CODE_ID)?.focus();
  }, [requestId]);

  const run = async (work: () => Promise<void>) => {
    if (pending) return;
    setPending(true);
    setError(undefined);
    try {
      await work();
    } catch (err) {
      setError(err instanceof Error ? err.message : OFFLINE);
      setCode('');
    } finally {
      setPending(false);
    }
  };

  const sendCode = () => {
    const parsed = emailSchema.safeParse(email);
    setEmailError(parsed.error?.issues[0].message);
    if (!parsed.success) return;
    void run(async () => {
      const data = await post('login-code', { email: parsed.data });
      setEmail(parsed.data);
      setRequestId(data.request_id);
      setCode('');
      setWait(RESEND_SECONDS);
    });
  };

  const verify = (value: string) =>
    void run(async () => {
      await post('login-verify', { email, request_id: requestId, code: value });
      // Data cached for a previous account must not show under this one
      queryClient.clear();
      router.push('/');
      router.refresh();
    });

  const handleCode = (value: string) => {
    setCode(value);
    if (value.length === CODE_LENGTH) verify(value);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!requestId) return sendCode();
    if (code.length === CODE_LENGTH) return verify(code);
    setError(`Nhập đủ ${CODE_LENGTH} số trong email`);
  };

  return (
    <form onSubmit={handleSubmit} noValidate className='flex flex-col gap-4'>
      {error && (
        <div
          role='alert'
          className='border-z-down-soft bg-z-down-soft text-z-down-text flex items-start gap-2.5 rounded-xl border px-3.5 py-2.5 text-[12px]'
        >
          <Icons.alertCircle className='mt-px size-4 shrink-0' aria-hidden='true' />
          <span>{error}</span>
        </div>
      )}
      {requestId ? (
        <div>
          <label htmlFor={CODE_ID} className={zText.label}>
            Mã đăng nhập
          </label>
          <TotpInput
            id={CODE_ID}
            length={CODE_LENGTH}
            value={code}
            onChange={handleCode}
            describedBy={HINT_ID}
          />
          <p id={HINT_ID} className='text-z-muted m-0 mt-1.5 text-[11px]'>
            Nếu <b className='text-z-fg'>{email}</b> là tài khoản quản trị, mã {CODE_LENGTH} số đã
            được gửi tới đó và dùng được trong 10 phút. Không thấy thì xem cả mục thư rác.
          </p>
        </div>
      ) : (
        <div>
          <label htmlFor='admin-email' className={zText.label}>
            Email quản trị
          </label>
          <input
            id='admin-email'
            type='email'
            autoComplete='username'
            placeholder='ten@congty.com'
            className={cn(zFieldClass, 'aria-invalid:border-z-down')}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            aria-invalid={!!emailError}
            aria-describedby={emailError ? 'admin-email-error' : undefined}
          />
          <FieldError id='admin-email-error' message={emailError} />
        </div>
      )}

      <ZButton type='submit' variant='primary' size='lg' disabled={pending} className='w-full'>
        {pending && <Icons.spinner className='size-4 animate-spin' aria-hidden='true' />}
        {requestId ? 'Đăng nhập' : 'Gửi mã về email'}
      </ZButton>

      {requestId && (
        <div className='flex items-center justify-between text-[12px]'>
          <button
            type='button'
            disabled={pending}
            onClick={() => {
              setRequestId(undefined);
              setError(undefined);
            }}
            className={cn(zText.link, zTouchText, 'cursor-pointer border-0 bg-transparent p-0')}
          >
            Đổi email
          </button>
          <button
            type='button'
            onClick={sendCode}
            disabled={pending || wait > 0}
            className={cn(
              zText.link,
              zTouchText,
              'cursor-pointer border-0 bg-transparent p-0 disabled:cursor-default disabled:opacity-60'
            )}
          >
            {wait > 0 ? `Gửi lại sau ${wait} giây` : 'Gửi lại mã'}
          </button>
        </div>
      )}
    </form>
  );
}
