'use client';

import * as React from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Icons } from '@/components/icons';
import { useAppForm } from '@/components/ui/tanstack-form';
import { ZButton } from '@/components/zentrix/primitives';
import { useFreezeWallet } from '@/features/wallet/api/account-queries';
import type { WalletRef } from '@/features/wallet/api/types';
import { ReasonField, reasonValid } from '@/features/wallet/components/reason-field';
import {
  SettleBanner,
  SettleDialogShell
} from '@/features/withdrawals/components/settle-dialog-shell';
import { memberKeys } from '../api/queries';
import { isFreezeDone, walletErrorText } from '../lib/wallet-error';

interface FreezeWalletDialogProps {
  walletRef: WalletRef;
  memberName: string;
  frozen: boolean;
  onClose: () => void;
}

const FREEZE_COPY = {
  action: 'Khóa ví',
  done: 'Đã khóa ví',
  already: 'đã bị khóa từ trước',
  effect:
    'Người này không tạo được lệnh rút mới, kể cả rút tự động. Ví vẫn nhận hoa hồng và vẫn bị thu hồi hoa hồng. Lệnh rút đang chạy không bị ảnh hưởng.'
};
const UNFREEZE_COPY = {
  action: 'Mở khóa ví',
  done: 'Đã mở khóa ví',
  already: 'đang mở, không cần mở khóa',
  effect: 'Người này tạo được lệnh rút mới ngay sau khi mở khóa.'
};

export function FreezeWalletDialog({
  walletRef,
  memberName,
  frozen,
  onClose
}: FreezeWalletDialogProps) {
  // Pinned at open: a background refetch must not turn "lock" into "unlock"
  const [freeze] = React.useState(!frozen);
  const copy = freeze ? FREEZE_COPY : UNFREEZE_COPY;
  const queryClient = useQueryClient();
  const mutation = useFreezeWallet();
  const form = useAppForm({
    defaultValues: { reason: '' },
    onSubmit: async ({ value }) => {
      try {
        await mutation.mutateAsync({ ref: walletRef, freeze, reason: value.reason.trim() });
        toast.success(`${copy.done} của ${memberName}`);
        onClose();
      } catch (err) {
        if (isFreezeDone(err)) {
          toast.info(`Ví của ${memberName} ${copy.already}`);
          onClose();
          return;
        }
        toast.error(walletErrorText(err, `${copy.action} thất bại`));
      } finally {
        void queryClient.invalidateQueries({ queryKey: memberKeys.all });
      }
    }
  });
  const tone = freeze ? 'down' : 'up';

  return (
    <SettleDialogShell
      open
      onOpenChange={(open) => !open && !mutation.isPending && onClose()}
      tone={tone}
      icon={<Icons.lock className='size-4' />}
      title={`${copy.action} của ${memberName}?`}
      subtitle='Lý do được ghi vào nhật ký quản trị'
      actions={
        <>
          <ZButton onClick={onClose} disabled={mutation.isPending}>
            Huỷ
          </ZButton>
          <form.Subscribe selector={(s) => s.values.reason}>
            {(reason) => (
              <ZButton
                variant='primary'
                disabled={!reasonValid(reason) || mutation.isPending}
                onClick={() => form.handleSubmit()}
              >
                {mutation.isPending && <Icons.spinner className='size-4 animate-spin' />}
                {copy.action}
              </ZButton>
            )}
          </form.Subscribe>
        </>
      }
    >
      <SettleBanner tone={tone} icon={<Icons.zInfo />}>
        {copy.effect}
      </SettleBanner>
      <form.Field name='reason'>
        {(field) => (
          <ReasonField
            id='freeze-reason'
            value={field.state.value}
            onChange={field.handleChange}
            onBlur={field.handleBlur}
          />
        )}
      </form.Field>
    </SettleDialogShell>
  );
}
