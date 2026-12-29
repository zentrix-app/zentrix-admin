'use client';

import * as React from 'react';
import { toast } from 'sonner';
import { Icons } from '@/components/icons';
import { ZButton } from '@/components/zentrix/primitives';
import { ZConfirm } from '@/components/zentrix/z-confirm';
import { Capability } from '@/features/team/capabilities';
import { useCurrentAdmin } from '@/features/team/hooks/use-current-admin';
import { useApproveKyc } from '../api/queries';
import type { KycProfileDto } from '../api/types';
import { kycErrorText } from '../constants';
import { RejectKycDialog } from './reject-kyc-dialog';

interface KycActionsProps {
  profile: KycProfileDto;
  onDone: () => void;
}

export function KycActions({ profile, onDone }: KycActionsProps) {
  const { can } = useCurrentAdmin();
  const approve = useApproveKyc();
  const [approving, setApproving] = React.useState(false);
  const [rejecting, setRejecting] = React.useState(false);
  if (!can(Capability.REVIEW_KYC, profile.tenantId)) return null;

  const confirmApprove = async () => {
    try {
      await approve.mutateAsync(profile);
      toast.success(`Đã duyệt hồ sơ của ${profile.memberName}`);
      onDone();
    } catch (err) {
      setApproving(false);
      toast.error(kycErrorText(err, 'Chưa duyệt được hồ sơ'));
    }
  };

  return (
    <div className='border-z-line-soft mt-auto flex flex-wrap gap-2.5 border-t pt-4'>
      <ZButton variant='primary' onClick={() => setApproving(true)}>
        <Icons.check /> Duyệt hồ sơ
      </ZButton>
      <ZButton onClick={() => setRejecting(true)}>
        <Icons.close /> Từ chối…
      </ZButton>
      <ZConfirm
        open={approving}
        onOpenChange={setApproving}
        title={`Duyệt hồ sơ của ${profile.memberName}?`}
        description={`Xác nhận ảnh rõ, khuôn mặt khớp và thông tin trên giấy tờ là ${profile.fullName}, số ${profile.idNumber}. Thành viên nhận được thông báo ngay.`}
        confirmLabel='Duyệt'
        pending={approve.isPending}
        onConfirm={() => void confirmApprove()}
      />
      {rejecting && (
        <RejectKycDialog profile={profile} onClose={() => setRejecting(false)} onDone={onDone} />
      )}
    </div>
  );
}
