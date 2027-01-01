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
import { useRotateWebhookSecret } from '../../api/admin-queries';
import { ConnectionPart, missingParts, type TenantConnectionDto } from '../../api/connection';
import { MissingPartsNote } from './missing-parts-note';
import { WebhookSecretReveal } from './webhook-secret-reveal';

interface WebhookSecretDialogProps {
  tenantId: string;
  tenantName: string;
  connection: TenantConnectionDto;
  onClose: () => void;
}

// Two stages: confirm the rotation, then show the new secret this one time
export function WebhookSecretDialog({
  tenantId,
  tenantName,
  connection,
  onClose
}: WebhookSecretDialogProps) {
  const [secret, setSecret] = React.useState<string | null>(null);
  const rotate = useRotateWebhookSecret(tenantId);
  const otherParts = missingParts(connection).filter((p) => p !== ConnectionPart.WEBHOOK_SECRET);

  const generate = async () => {
    try {
      const { webhook_secret } = await rotate.mutateAsync();
      if (webhook_secret) setSecret(webhook_secret);
      else toast.error('Máy chủ không trả về khóa, hãy tạo lại');
    } catch (err) {
      toast.error(apiErrorMessage(err, 'Không tạo được khóa'));
    }
  };

  // Escape or an outside click must not lose a secret that cannot be shown again
  const handleOpenChange = (open: boolean) => {
    if (open || rotate.isPending) return;
    if (secret) toast.warning('Lưu khóa rồi bấm "Tôi đã lưu khóa" để đóng');
    else onClose();
  };

  return (
    <SettleDialogShell
      open
      onOpenChange={handleOpenChange}
      tone={secret ? 'up' : 'down'}
      icon={<Icons.lock className='size-4' />}
      title={secret ? 'Khóa webhook mới' : `Tạo khóa webhook cho ${tenantName}?`}
      subtitle={secret ? tenantName : 'Dùng để sàn ký dữ liệu lệnh gửi về'}
      actions={
        secret ? (
          <ZButton variant='primary' onClick={onClose}>
            Tôi đã lưu khóa
          </ZButton>
        ) : (
          <>
            <ZButton onClick={onClose} disabled={rotate.isPending}>
              Huỷ
            </ZButton>
            <ZButton variant='primary' onClick={generate} disabled={rotate.isPending}>
              {rotate.isPending && <Icons.spinner className='size-4 animate-spin' />}
              {connection.hasWebhookSecret ? 'Thay khóa cũ' : 'Tạo khóa'}
            </ZButton>
          </>
        )
      }
    >
      {secret ? (
        <WebhookSecretReveal secret={secret} />
      ) : (
        <>
          <SettleBanner tone='down' icon={<Icons.zInfo />}>
            {connection.hasWebhookSecret
              ? 'Khóa đang dùng sẽ hết hiệu lực trong khoảng 30 giây, không có thời gian chạy song song. Lệnh sàn gửi về bị từ chối cho tới khi sàn đổi sang khóa mới.'
              : connection.updatedAt
                ? 'Sàn chưa có khóa nên lệnh gửi về đang bị từ chối. Tạo khóa rồi gửi cho sàn để bắt đầu nhận lệnh.'
                : 'Nếu sàn đang ký bằng khóa cấu hình trên máy chủ, khóa đó sẽ hết hiệu lực trong khoảng 30 giây. Sàn phải đổi sang khóa mới.'}
          </SettleBanner>
          <MissingPartsNote parts={otherParts} saved={!!connection.updatedAt} />
        </>
      )}
    </SettleDialogShell>
  );
}
