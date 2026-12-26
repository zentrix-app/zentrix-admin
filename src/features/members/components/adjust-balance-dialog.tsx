'use client';

import * as React from 'react';
import { useStore } from '@tanstack/react-form';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Icons } from '@/components/icons';
import { useAppForm } from '@/components/ui/tanstack-form';
import { ZButton, ZSegmented, zFieldClass, zText } from '@/components/zentrix/primitives';
import { useAdjustBalance } from '@/features/wallet/api/account-queries';
import type { WalletAccountDto, WalletRef } from '@/features/wallet/api/types';
import { ReasonField, reasonValid } from '@/features/wallet/components/reason-field';
import {
  SettleBanner,
  SettleDialogShell
} from '@/features/withdrawals/components/settle-dialog-shell';
import { ChecklistItem } from '@/features/withdrawals/components/settle-fields';
import { formatDecimal } from '@/lib/decimal';
import { newIdempotencyKey } from '@/lib/idempotency';
import { cn } from '@/lib/utils';
import { memberKeys } from '../api/queries';
import { AdjustDirection, isOutcomeUnknown, previewAdjustment } from '../lib/adjustment';
import { walletErrorText } from '../lib/wallet-error';
import { AdjustmentSummary } from './adjustment-summary';

const DIRECTION_OPTIONS = [
  { value: AdjustDirection.CREDIT, label: 'Cộng tiền' },
  { value: AdjustDirection.DEBIT, label: 'Trừ tiền' }
];

const DEFAULT_VALUES = {
  direction: AdjustDirection.CREDIT,
  amount: '',
  reason: '',
  // Before/change figures the admin ticked; any later move unticks the box
  confirmed: ''
};

interface AdjustBalanceDialogProps {
  walletRef: WalletRef;
  memberName: string;
  account: WalletAccountDto;
  onClose: () => void;
}

// Mount once per opening: the idempotency key lives as long as the dialog
export function AdjustBalanceDialog({
  walletRef,
  memberName,
  account,
  onClose
}: AdjustBalanceDialogProps) {
  const [idempotencyKey] = React.useState(newIdempotencyKey);
  // Set after an unclear failure: the retry must repeat the same request, so inputs stay locked
  const [pinned, setPinned] = React.useState<string | null>(null);
  const locked = pinned !== null;
  const available = pinned ?? account.available;
  const queryClient = useQueryClient();
  const adjust = useAdjustBalance();
  const form = useAppForm({
    defaultValues: DEFAULT_VALUES,
    onSubmit: async ({ value }) => {
      const preview = previewAdjustment(available, value.direction, value.amount);
      if (!preview) return;
      try {
        await adjust.mutateAsync({
          ...walletRef,
          amount: preview.amount,
          reason: value.reason.trim(),
          idempotencyKey
        });
        void queryClient.invalidateQueries({ queryKey: memberKeys.all });
        toast.success(`Đã điều chỉnh số dư của ${memberName}`);
        onClose();
      } catch (err) {
        if (isOutcomeUnknown(err)) setPinned(available);
        toast.error(walletErrorText(err, 'Điều chỉnh số dư thất bại'));
      }
    }
  });
  const values = useStore(form.store, (s) => s.values);
  const preview = previewAdjustment(available, values.direction, values.amount);
  const previewKey = preview ? `${preview.before}:${preview.change}` : '';
  const ready =
    !!preview &&
    !preview.overdraws &&
    reasonValid(values.reason) &&
    values.confirmed === previewKey &&
    !adjust.isPending;
  const amountInvalid = values.amount.length > 0 && !preview;

  return (
    <SettleDialogShell
      open
      onOpenChange={(open) => !open && !adjust.isPending && onClose()}
      tone='down'
      icon={<Icons.zWallet className='size-4' />}
      title={`Điều chỉnh số dư của ${memberName}`}
      subtitle='Tiền thay đổi ngay và được ghi vào sổ cái, không xóa được'
      actions={
        <>
          <ZButton onClick={onClose} disabled={adjust.isPending}>
            Huỷ
          </ZButton>
          <ZButton variant='primary' disabled={!ready} onClick={() => form.handleSubmit()}>
            {adjust.isPending && <Icons.spinner className='size-4 animate-spin' />}
            {locked ? 'Thử lại đúng yêu cầu này' : 'Điều chỉnh số dư'}
          </ZButton>
        </>
      }
    >
      {locked && (
        <SettleBanner tone='down' icon={<Icons.zInfo />}>
          Chưa rõ yêu cầu vừa rồi đã được ghi hay chưa. Bấm thử lại ngay tại đây, tiền chỉ đổi một
          lần. Nếu đóng hộp này, hãy xem Sổ cái trước khi điều chỉnh tiếp.
        </SettleBanner>
      )}
      <fieldset disabled={locked || adjust.isPending} className='m-0 grid gap-4 border-0 p-0'>
        <form.Field name='direction'>
          {(field) => (
            <ZSegmented
              ariaLabel='Loại điều chỉnh'
              value={field.state.value}
              onValueChange={(next) => !locked && field.handleChange(next)}
              options={DIRECTION_OPTIONS}
            />
          )}
        </form.Field>
        <form.Field name='amount'>
          {(field) => (
            <div>
              <label htmlFor='adjust-amount' className={zText.label}>
                Số tiền ({account.currency})
              </label>
              <input
                id='adjust-amount'
                inputMode='decimal'
                autoComplete='off'
                value={field.state.value}
                onChange={(e) => field.handleChange(e.target.value)}
                onBlur={field.handleBlur}
                placeholder='25.50'
                aria-invalid={amountInvalid}
                aria-describedby='adjust-amount-note'
                className={cn(zFieldClass, 'font-mono')}
              />
              <div
                id='adjust-amount-note'
                className={cn(
                  'mt-1.5 text-[11px]',
                  amountInvalid ? 'text-z-down-text' : 'text-z-muted'
                )}
              >
                Số lớn hơn 0, dùng dấu chấm, tối đa 6 số lẻ
              </div>
            </div>
          )}
        </form.Field>
        <form.Field name='reason'>
          {(field) => (
            <ReasonField
              id='adjust-reason'
              value={field.state.value}
              onChange={field.handleChange}
              onBlur={field.handleBlur}
            />
          )}
        </form.Field>
      </fieldset>
      <AdjustmentSummary
        preview={preview}
        currentLabel={formatDecimal(available)}
        currency={account.currency}
      />
      <form.Field name='confirmed'>
        {(field) => (
          <ChecklistItem
            checked={!!preview && field.state.value === previewKey}
            onChange={(checked) => field.handleChange(checked ? previewKey : '')}
          >
            Tôi đã kiểm tra số dư trước và sau khi điều chỉnh
          </ChecklistItem>
        )}
      </form.Field>
    </SettleDialogShell>
  );
}
