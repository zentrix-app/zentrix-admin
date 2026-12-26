'use client';

import { toast } from 'sonner';
import { Icons } from '@/components/icons';
import { SettleReasonDialog } from '@/features/withdrawals/components/settle-reason-dialog';
import { useRejectKyc } from '../api/queries';
import type { KycProfileDto } from '../api/types';
import { kycErrorText } from '../constants';

interface RejectKycDialogProps {
  profile: KycProfileDto;
  onClose: () => void;
  onDone: () => void;
}

export function RejectKycDialog({ profile, onClose, onDone }: RejectKycDialogProps) {
  const reject = useRejectKyc();
  const { tenantUserId, submittedAt, memberName } = profile;

  const confirm = async (reason: string) => {
    try {
      await reject.mutateAsync({ tenantUserId, submittedAt, reason });
      toast.success(`Đã từ chối hồ sơ của ${memberName}`);
      onDone();
    } catch (err) {
      toast.error(kycErrorText(err, 'Chưa từ chối được hồ sơ'));
    }
  };

  return (
    <SettleReasonDialog
      id='kyc-reject-reason'
      tone='down'
      icon={<Icons.close className='size-4' />}
      title={`Từ chối hồ sơ của ${memberName}?`}
      subtitle='Thành viên có thể nộp lại hồ sơ mới'
      effect={
        <>
          Thành viên <b className='text-z-fg'>đọc được lý do này</b>. Hãy ghi rõ cần sửa gì.
        </>
      }
      confirmLabel='Từ chối hồ sơ'
      placeholder='VD: Ảnh mặt trước bị mờ, hãy chụp lại đủ bốn góc'
      pending={reject.isPending}
      onConfirm={(reason) => void confirm(reason)}
      onClose={onClose}
    />
  );
}
