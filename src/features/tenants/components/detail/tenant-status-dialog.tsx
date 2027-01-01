'use client';

import * as React from 'react';
import { toast } from 'sonner';
import { Icons } from '@/components/icons';
import { ZButton } from '@/components/zentrix/primitives';
import {
  SettleBanner,
  SettleDialogShell
} from '@/features/withdrawals/components/settle-dialog-shell';
import { apiErrorMessage } from '@/lib/api-error';
import { useUpdateTenant } from '../../api/admin-queries';
import { TenantBackendStatus, type TenantDto } from '../../api/types';

const ACTIVATE = {
  status: TenantBackendStatus.ACTIVE,
  action: 'Kích hoạt sàn',
  done: 'Đã kích hoạt',
  effect:
    'Đại lý và trader của sàn đăng nhập được ngay qua SSO. Webhook lệnh và sao kê chạy lại sau khoảng 30 giây nếu kết nối đang bật và đủ cấu hình.'
};
const SUSPEND = {
  status: TenantBackendStatus.SUSPENDED,
  action: 'Tạm ngưng sàn',
  done: 'Đã tạm ngưng',
  effect:
    'Thành viên của sàn không đăng nhập mới được và phiên đang mở không gia hạn được. Lệnh sàn gửi về bị từ chối và sao kê ngừng tự kéo, nên hoa hồng của lệnh mới không được ghi nhận trong thời gian này. Dữ liệu và số dư cũ được giữ nguyên.'
};

interface TenantStatusDialogProps {
  tenant: TenantDto;
  onClose: () => void;
}

export function TenantStatusDialog({ tenant, onClose }: TenantStatusDialogProps) {
  // Pinned at open so a background refetch cannot flip the action
  const [copy] = React.useState(tenant.isActive ? SUSPEND : ACTIVATE);
  const update = useUpdateTenant(tenant.id);
  const tone = copy === SUSPEND ? 'down' : 'up';

  const submit = async () => {
    try {
      await update.mutateAsync({ status: copy.status });
      toast.success(`${copy.done} ${tenant.name}`);
      onClose();
    } catch (err) {
      toast.error(apiErrorMessage(err, `${copy.action} thất bại`));
    }
  };

  return (
    <SettleDialogShell
      open
      onOpenChange={(open) => !open && !update.isPending && onClose()}
      tone={tone}
      icon={<Icons.zSettings className='size-4' />}
      title={`${copy.action}: ${tenant.name}`}
      subtitle={<span className='font-mono'>{tenant.code}</span>}
      actions={
        <>
          <ZButton onClick={onClose} disabled={update.isPending}>
            Huỷ
          </ZButton>
          <ZButton variant='primary' onClick={submit} disabled={update.isPending}>
            {update.isPending && <Icons.spinner className='size-4 animate-spin' />}
            {copy.action}
          </ZButton>
        </>
      }
    >
      <SettleBanner tone={tone} icon={<Icons.zInfo />}>
        {copy.effect}
      </SettleBanner>
    </SettleDialogShell>
  );
}
