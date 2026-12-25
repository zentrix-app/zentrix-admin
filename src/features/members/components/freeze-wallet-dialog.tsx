'use client';

import * as React from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Icons } from '@/components/icons';
import { useFreezeWallet } from '@/features/wallet/api/account-queries';
import type { WalletRef } from '@/features/wallet/api/types';
import { SettleReasonDialog } from '@/features/withdrawals/components/settle-reason-dialog';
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

  const confirm = async (reason: string) => {
    try {
      await mutation.mutateAsync({ ref: walletRef, freeze, reason });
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
  };

  return (
    <SettleReasonDialog
      id='freeze-reason'
      tone={freeze ? 'down' : 'up'}
      icon={<Icons.lock className='size-4' />}
      title={`${copy.action} của ${memberName}?`}
      subtitle='Lý do được ghi vào nhật ký quản trị'
      effect={copy.effect}
      confirmLabel={copy.action}
      pending={mutation.isPending}
      onConfirm={(reason) => void confirm(reason)}
      onClose={onClose}
    />
  );
}
