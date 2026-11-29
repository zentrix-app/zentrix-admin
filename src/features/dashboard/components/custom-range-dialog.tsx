'use client';

import * as React from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog';
import { ZButton, zFieldClass, zText } from '@/components/zentrix/primitives';
import { daysBetween } from '@/features/analytics/lib/dates';
import { MAX_RANGE_DAYS } from '@/features/analytics/lib/range';
import { cn } from '@/lib/utils';

interface CustomRangeDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialFrom: string;
  initialTo: string;
  minDate: string;
  maxDate: string;
  onApply: (from: string, to: string) => void;
}

type RangeFormProps = Omit<CustomRangeDialogProps, 'open'>;

// Lives inside the dialog content, so each opening starts from the current range
function RangeForm({
  onOpenChange,
  initialFrom,
  initialTo,
  minDate,
  maxDate,
  onApply
}: RangeFormProps) {
  const [from, setFrom] = React.useState(initialFrom);
  const [to, setTo] = React.useState(initialTo);

  const length = from && to ? daysBetween(from, to) + 1 : 0;
  const error =
    !from || !to
      ? 'Chọn đủ ngày bắt đầu và kết thúc.'
      : from > to
        ? 'Ngày bắt đầu phải trước ngày kết thúc.'
        : length > MAX_RANGE_DAYS
          ? `Tối đa ${MAX_RANGE_DAYS} ngày.`
          : null;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (error) return;
    onApply(from, to);
    onOpenChange(false);
  };

  return (
    <form onSubmit={submit} className='flex flex-col gap-4'>
      <DialogHeader>
        <DialogTitle>Tuỳ chọn khoảng ngày</DialogTitle>
        <DialogDescription className='text-z-muted'>
          Kỳ trước là cùng số ngày ngay trước khoảng này.
        </DialogDescription>
      </DialogHeader>
      <div className='grid grid-cols-2 gap-3 max-[480px]:grid-cols-1'>
        <label>
          <span className={zText.label}>Từ ngày</span>
          <input
            type='date'
            value={from}
            min={minDate}
            max={maxDate}
            onChange={(e) => setFrom(e.target.value)}
            className={zFieldClass}
          />
        </label>
        <label>
          <span className={zText.label}>Đến ngày</span>
          <input
            type='date'
            value={to}
            min={minDate}
            max={maxDate}
            onChange={(e) => setTo(e.target.value)}
            className={zFieldClass}
          />
        </label>
      </div>
      <p
        role={error ? 'alert' : undefined}
        className={cn('text-[12px]', error ? 'text-z-down-text' : 'text-z-muted')}
      >
        {error ?? `${length} ngày`}
      </p>
      <DialogFooter>
        <ZButton size='sm' onClick={() => onOpenChange(false)}>
          Huỷ
        </ZButton>
        <ZButton size='sm' variant='primary' type='submit' disabled={!!error}>
          Áp dụng
        </ZButton>
      </DialogFooter>
    </form>
  );
}

export function CustomRangeDialog({ open, ...props }: CustomRangeDialogProps) {
  return (
    <Dialog open={open} onOpenChange={props.onOpenChange}>
      <DialogContent className='bg-z-surface border-z-line rounded-[20px] sm:max-w-md'>
        <RangeForm {...props} />
      </DialogContent>
    </Dialog>
  );
}
