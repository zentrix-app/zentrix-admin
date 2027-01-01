import * as React from 'react';
import { zText } from '@/components/zentrix/primitives';
import { ZSelect } from '@/components/zentrix/z-select';
import { REFUND_REASON_LABEL, REFUND_REASONS } from '../constants';
import type { RefundReason } from '../types';

interface ChecklistItemProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  children: React.ReactNode;
}

export function ChecklistItem({ checked, onChange, children }: ChecklistItemProps) {
  return (
    <label className='flex cursor-pointer items-start gap-2.5 py-1.5 text-[12px] pointer-coarse:py-3.5'>
      <input
        type='checkbox'
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className='accent-z-primary mt-[3px] size-3.5 shrink-0 cursor-pointer'
      />
      <span>{children}</span>
    </label>
  );
}

interface ReasonSelectProps {
  value: RefundReason;
  onChange: (value: RefundReason) => void;
}

const REASON_OPTIONS = REFUND_REASONS.map((reason) => ({
  value: reason,
  label: REFUND_REASON_LABEL[reason]
}));

export function ReasonSelect({ value, onChange }: ReasonSelectProps) {
  return (
    <div>
      <label htmlFor='refund-reason' className={zText.label}>
        Lý do
      </label>
      <ZSelect
        id='refund-reason'
        value={value}
        onValueChange={(next) => onChange(next as RefundReason)}
        options={REASON_OPTIONS}
        className='data-[size=default]:h-11'
      />
    </div>
  );
}
