'use client';

import { REGEXP_ONLY_DIGITS } from 'input-otp';
import { InputOTP, InputOTPGroup, InputOTPSlot } from '@/components/ui/input-otp';

export const TOTP_LENGTH = 6;

// Separate digit boxes styled like the canvas .field
const SLOT_CLASS =
  'bg-z-sunken dark:bg-z-sunken border-z-line2 num h-12 w-11 flex-1 rounded-xl border text-lg font-semibold text-z-fg shadow-none first:rounded-xl first:border last:rounded-xl data-[active=true]:border-z-primary data-[active=true]:ring-z-primary-line aria-invalid:border-z-down';

interface TotpInputProps {
  id: string;
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  invalid?: boolean;
  describedBy?: string;
  disabled?: boolean;
}

export function TotpInput({
  id,
  value,
  onChange,
  onBlur,
  invalid,
  describedBy,
  disabled
}: TotpInputProps) {
  return (
    <InputOTP
      id={id}
      maxLength={TOTP_LENGTH}
      pattern={REGEXP_ONLY_DIGITS}
      autoComplete='one-time-code'
      value={value}
      onChange={onChange}
      onBlur={onBlur}
      disabled={disabled}
      aria-invalid={invalid}
      aria-describedby={describedBy}
      containerClassName='justify-between'
    >
      <InputOTPGroup className='w-full justify-between gap-2 max-[520px]:gap-1.5'>
        {Array.from({ length: TOTP_LENGTH }, (_, i) => (
          <InputOTPSlot key={i} index={i} className={SLOT_CLASS} aria-invalid={invalid} />
        ))}
      </InputOTPGroup>
    </InputOTP>
  );
}
