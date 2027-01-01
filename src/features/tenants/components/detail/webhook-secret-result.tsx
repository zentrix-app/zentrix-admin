'use client';

import { toast } from 'sonner';
import { Icons } from '@/components/icons';
import { ZButton } from '@/components/zentrix/primitives';
import { SettleDialogShell } from '@/features/withdrawals/components/settle-dialog-shell';
import { WebhookSecretReveal } from './webhook-secret-reveal';

interface WebhookSecretResultProps {
  tenantName: string;
  secret: string;
  onClose: () => void;
}

// Shows a new key this one time
export function WebhookSecretResult({ tenantName, secret, onClose }: WebhookSecretResultProps) {
  const copyAndClose = async () => {
    try {
      await navigator.clipboard.writeText(secret);
    } catch {
      toast.error('Không tự sao chép được. Hãy chép khóa bằng tay rồi bấm "Tôi đã lưu khóa"');
      return;
    }
    toast.success('Đã sao chép khóa webhook');
    onClose();
  };

  return (
    <SettleDialogShell
      open
      // Escape or an outside click must not lose a secret that cannot be shown again
      onOpenChange={(open) =>
        !open && toast.warning('Sao chép khóa trước, khóa này không xem lại được')
      }
      tone='up'
      icon={<Icons.lock className='size-4' />}
      title='Khóa webhook mới'
      subtitle={tenantName}
      actions={
        <>
          <ZButton onClick={onClose}>Tôi đã lưu khóa</ZButton>
          <ZButton variant='primary' onClick={copyAndClose}>
            <Icons.zCopy size={16} /> Sao chép và đóng
          </ZButton>
        </>
      }
    >
      <WebhookSecretReveal secret={secret} />
    </SettleDialogShell>
  );
}
