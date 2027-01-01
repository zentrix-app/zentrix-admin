'use client';

import { toast } from 'sonner';
import { Icons } from '@/components/icons';
import { revalidateLogic, useAppForm } from '@/components/ui/tanstack-form';
import { ZButton, zFieldClass, zText } from '@/components/zentrix/primitives';
import { cn } from '@/lib/utils';
import { FieldError, fieldError } from './field-error';
import { credentialsSchema, type Credentials } from './login-steps';

const FORGOT_PASSWORD_MESSAGE = 'Liên hệ chủ sở hữu console để đặt lại mật khẩu';
const INPUT_CLASS = cn(zFieldClass, 'h-12');

interface CredentialsStepProps {
  initial: Credentials;
  onNext: (credentials: Credentials) => void;
}

export function CredentialsStep({ initial, onNext }: CredentialsStepProps) {
  const form = useAppForm({
    defaultValues: initial,
    // Validate on submit, then live per field once the first attempt failed
    validationLogic: revalidateLogic(),
    validators: { onDynamic: credentialsSchema },
    onSubmit: ({ value }) => onNext({ email: value.email.trim(), password: value.password })
  });

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    e.stopPropagation();
    void form.handleSubmit();
  };

  return (
    <form onSubmit={submit} noValidate className='flex flex-col gap-4'>
      <form.AppField name='email'>
        {(field) => (
          <div>
            <label htmlFor='admin-email' className={zText.label}>
              Email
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
                className={cn(zText.link, 'cursor-pointer border-0 bg-transparent p-0 text-[13px]')}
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

      <ZButton
        type='submit'
        variant='primary'
        size='lg'
        className='mt-1 h-12 w-full text-[15px] font-semibold'
      >
        Tiếp tục
        <Icons.arrowRight className='size-4' aria-hidden='true' />
      </ZButton>
    </form>
  );
}
