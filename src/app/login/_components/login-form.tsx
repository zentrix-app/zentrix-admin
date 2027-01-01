'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { z } from 'zod';
import { Icons } from '@/components/icons';
import { revalidateLogic, useAppForm } from '@/components/ui/tanstack-form';
import { ZButton, zFieldClass, zText, zTouchText } from '@/components/zentrix/primitives';
import { cn } from '@/lib/utils';
import { FieldError, fieldError } from './field-error';
import { TOTP_LENGTH, TotpInput } from './totp-input';

const loginSchema = z.object({
  email: z.string().trim().min(1, 'Vui lòng nhập Email').email('Email không đúng định dạng'),
  password: z.string().min(1, 'Vui lòng nhập Mật khẩu'),
  totp: z
    .string()
    .regex(new RegExp(`^\\d{${TOTP_LENGTH}}$`), `Nhập đủ ${TOTP_LENGTH} số mã xác thực 2FA`)
});

type LoginFormValues = z.infer<typeof loginSchema>;

const DEFAULT_VALUES: LoginFormValues = { email: '', password: '', totp: '' };
const TOTP_HINT_ID = 'admin-totp-hint';
const FORGOT_PASSWORD_MESSAGE = 'Liên hệ chủ sở hữu console để đặt lại mật khẩu';
// zFieldClass has no invalid state of its own
const INPUT_CLASS = cn(zFieldClass, 'aria-invalid:border-z-down');
const DEFAULT_LOGIN_ERROR = 'Email, mật khẩu hoặc mã 2FA không chính xác';

export function LoginForm() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [serverError, setServerError] = React.useState<string>();

  const form = useAppForm({
    defaultValues: DEFAULT_VALUES,
    // Validate on submit, then live per field once the first attempt failed
    validationLogic: revalidateLogic(),
    validators: { onDynamic: loginSchema },
    onSubmit: async ({ value }) => {
      setIsSubmitting(true);
      setServerError(undefined);
      const toastId = toast.loading('Đang xác thực thông tin Quản trị...');
      try {
        // auth-svc AdminLoginRequest: email, password, totp_code
        const res = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: value.email.trim(),
            password: value.password,
            totp_code: value.totp
          })
        });

        const json = await res.json().catch(() => null);

        if (!res.ok || !json?.success) {
          const msg = json?.error?.message || DEFAULT_LOGIN_ERROR;
          toast.dismiss(toastId);
          setServerError(msg);
          form.setFieldValue('totp', '');
          return;
        }

        toast.success('Đăng nhập thành công, đang chuyển hướng…', { id: toastId });
        // Data cached for a previous account must not show under this one
        queryClient.clear();
        router.push('/');
        router.refresh();
      } catch (err: unknown) {
        toast.dismiss(toastId);
        setServerError(err instanceof Error ? err.message : 'Lỗi kết nối tới máy chủ xác thực');
      } finally {
        setIsSubmitting(false);
      }
    }
  });

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    e.stopPropagation();
    await form.handleSubmit();
  };

  return (
    <form onSubmit={handleFormSubmit} noValidate className='flex flex-col gap-4'>
      {serverError && (
        <div
          role='alert'
          className='border-z-down-soft bg-z-down-soft text-z-down-text flex items-start gap-2.5 rounded-xl border px-3.5 py-2.5 text-[12px]'
        >
          <Icons.alertCircle className='mt-px size-4 shrink-0' aria-hidden='true' />
          <span>{serverError}</span>
        </div>
      )}
      <form.AppField name='email'>
        {(field) => (
          <div>
            <label htmlFor='admin-email' className={zText.label}>
              Email công việc
            </label>
            <input
              id='admin-email'
              type='email'
              autoComplete='username'
              placeholder='ten@congty.com'
              className={INPUT_CLASS}
              value={field.state.value}
              onChange={(e) => field.handleChange(e.target.value)}
              onBlur={field.handleBlur}
              aria-invalid={!!fieldError(field.state.meta)}
              aria-describedby={fieldError(field.state.meta) ? 'admin-email-error' : undefined}
            />
            <FieldError id='admin-email-error' message={fieldError(field.state.meta)} />
          </div>
        )}
      </form.AppField>

      <form.AppField name='password'>
        {(field) => (
          <div>
            <div className='flex items-baseline justify-between'>
              <label htmlFor='admin-password' className={zText.label}>
                Mật khẩu
              </label>
              <button
                type='button'
                onClick={() => toast.info(FORGOT_PASSWORD_MESSAGE)}
                className={cn(
                  zText.link,
                  zTouchText,
                  'cursor-pointer border-0 bg-transparent p-0 text-[11px]'
                )}
              >
                Quên mật khẩu?
              </button>
            </div>
            <input
              id='admin-password'
              type='password'
              autoComplete='current-password'
              placeholder='Nhập mật khẩu'
              className={INPUT_CLASS}
              value={field.state.value}
              onChange={(e) => field.handleChange(e.target.value)}
              onBlur={field.handleBlur}
              aria-invalid={!!fieldError(field.state.meta)}
              aria-describedby={fieldError(field.state.meta) ? 'admin-password-error' : undefined}
            />
            <FieldError id='admin-password-error' message={fieldError(field.state.meta)} />
          </div>
        )}
      </form.AppField>

      <form.AppField name='totp'>
        {(field) => (
          <div>
            <label htmlFor='admin-totp' className={zText.label}>
              Mã xác thực 2FA
            </label>
            <TotpInput
              id='admin-totp'
              value={field.state.value}
              onChange={field.handleChange}
              onBlur={field.handleBlur}
              invalid={!!fieldError(field.state.meta)}
              describedBy={TOTP_HINT_ID}
            />
            <p
              id={TOTP_HINT_ID}
              className={cn(
                'm-0 mt-1.5 text-[11px]',
                fieldError(field.state.meta) ? 'text-z-down-text' : 'text-z-muted'
              )}
            >
              {fieldError(field.state.meta) ??
                `Mở ứng dụng xác thực (Google Authenticator, 1Password…) và nhập mã ${TOTP_LENGTH} số.`}
            </p>
          </div>
        )}
      </form.AppField>

      <ZButton type='submit' variant='primary' size='lg' disabled={isSubmitting} className='w-full'>
        {isSubmitting && <Icons.spinner className='size-4 animate-spin' aria-hidden='true' />}
        Đăng nhập
      </ZButton>
    </form>
  );
}
