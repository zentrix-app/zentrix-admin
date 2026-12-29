'use client';

import * as React from 'react';
import { toast } from 'sonner';
import { Icons } from '@/components/icons';
import { SettleReasonDialog } from '@/features/withdrawals/components/settle-reason-dialog';
import { useSetMemberStatus } from '../api/queries';
import { MemberStatus, type MemberDto } from '../api/types';
import { memberErrorText } from '../lib/member-error';

const SUSPEND_COPY = {
  action: 'Tạm ngưng',
  done: 'Đã tạm ngưng',
  effect:
    'Người này không dùng được Zentrix và không rút được tiền, kể cả rút tự động. Họ vẫn nhận hoa hồng và vẫn bị thu hồi hoa hồng. Lệnh rút đang chạy không bị ảnh hưởng.'
};
const ACTIVATE_COPY = {
  action: 'Kích hoạt lại',
  done: 'Đã kích hoạt lại',
  effect: 'Người này dùng Zentrix và tạo lệnh rút được ngay. Nếu ví đang bị khóa, ví vẫn khóa.'
};

interface MemberStatusDialogProps {
  member: MemberDto;
  onClose: () => void;
}

export function MemberStatusDialog({ member, onClose }: MemberStatusDialogProps) {
  // Pinned at open: a background refetch must not turn "suspend" into "activate"
  const [suspend] = React.useState(member.status !== MemberStatus.SUSPENDED);
  const copy = suspend ? SUSPEND_COPY : ACTIVATE_COPY;
  const setStatus = useSetMemberStatus();

  const confirm = async (reason: string) => {
    try {
      await setStatus.mutateAsync({
        ref: { tenantId: member.tenantId, tenantUserId: member.id },
        suspend,
        reason
      });
      toast.success(`${copy.done} ${member.name}`);
      onClose();
    } catch (err) {
      toast.error(memberErrorText(err, `${copy.action} thất bại`));
    }
  };

  return (
    <SettleReasonDialog
      id='member-status-reason'
      tone={suspend ? 'down' : 'up'}
      icon={suspend ? <Icons.userX className='size-4' /> : <Icons.userCheck className='size-4' />}
      title={`${copy.action} ${member.name}?`}
      subtitle='Lý do được lưu cùng trạng thái và ghi vào nhật ký quản trị'
      effect={copy.effect}
      confirmLabel={copy.action}
      pending={setStatus.isPending}
      onConfirm={(reason) => void confirm(reason)}
      onClose={onClose}
    />
  );
}
