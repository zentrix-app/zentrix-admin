'use client';

import { Icons } from '@/components/icons';
import { ZButton } from '@/components/zentrix/primitives';
import {
  SettleBanner,
  SettleDialogShell
} from '@/features/withdrawals/components/settle-dialog-shell';
import { ConnectionPart, missingParts, type TenantConnectionDto } from '../../api/connection';
import { MissingPartsNote } from './missing-parts-note';

interface WebhookSecretDialogProps {
  tenantName: string;
  connection: TenantConnectionDto;
  busy: boolean;
  onConfirm: () => void;
  onClose: () => void;
}

// Asks before a key that may be in use stops working
export function WebhookSecretDialog({
  tenantName,
  connection,
  busy,
  onConfirm,
  onClose
}: WebhookSecretDialogProps) {
  const otherParts = missingParts(connection).filter((p) => p !== ConnectionPart.WEBHOOK_SECRET);
  return (
    <SettleDialogShell
      open
      onOpenChange={(open) => !open && !busy && onClose()}
      tone='down'
      icon={<Icons.lock className='size-4' />}
      title={`Tạo khóa webhook cho ${tenantName}?`}
      subtitle='Dùng để sàn ký dữ liệu lệnh gửi về'
      actions={
        <>
          <ZButton onClick={onClose} disabled={busy}>
            Huỷ
          </ZButton>
          <ZButton variant='primary' onClick={onConfirm} disabled={busy}>
            {busy && <Icons.spinner className='size-4 animate-spin' />}
            {connection.hasWebhookSecret ? 'Thay khóa cũ' : 'Tạo khóa'}
          </ZButton>
        </>
      }
    >
      <SettleBanner tone='down' icon={<Icons.zInfo />}>
        {connection.hasWebhookSecret
          ? 'Khóa đang dùng sẽ hết hiệu lực trong khoảng 30 giây, không có thời gian chạy song song. Lệnh sàn gửi về bị từ chối cho tới khi sàn đổi sang khóa mới.'
          : connection.updatedAt
            ? 'Sàn chưa có khóa nên lệnh gửi về đang bị từ chối. Tạo khóa rồi gửi cho sàn để bắt đầu nhận lệnh.'
            : 'Nếu sàn đang ký bằng khóa cấu hình trên máy chủ, khóa đó sẽ hết hiệu lực trong khoảng 30 giây. Sàn phải đổi sang khóa mới.'}
      </SettleBanner>
      <MissingPartsNote parts={otherParts} saved={!!connection.updatedAt} />
    </SettleDialogShell>
  );
}
