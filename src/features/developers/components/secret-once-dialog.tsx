'use client';

import { toast } from 'sonner';
import { Icons } from '@/components/icons';
import { ZButton } from '@/components/zentrix/primitives';
import { CopyField } from '@/features/tenants/components/shared/copy-field';
import {
  SettleBanner,
  SettleDialogShell
} from '@/features/withdrawals/components/settle-dialog-shell';

interface SecretOnceDialogProps {
  title: string;
  subtitle: string;
  label: string;
  value: string;
  note: string;
  onClose: () => void;
}

// Shows a one-time secret; only the button closes it, so a stray click cannot lose the value
export function SecretOnceDialog({
  title,
  subtitle,
  label,
  value,
  note,
  onClose
}: SecretOnceDialogProps) {
  return (
    <SettleDialogShell
      open
      onOpenChange={(open) => !open && toast.warning('Lưu khoá rồi bấm "Tôi đã lưu khoá" để đóng')}
      tone='up'
      icon={<Icons.lock className='size-4' />}
      title={title}
      subtitle={subtitle}
      actions={
        <ZButton variant='primary' onClick={onClose}>
          Tôi đã lưu khoá
        </ZButton>
      }
    >
      <SettleBanner tone='up' icon={<Icons.zInfo />}>
        Giá trị này <b className='text-z-fg'>chỉ hiện một lần</b>. Sao chép và gửi cho đội kỹ thuật
        của sàn qua kênh riêng. {note}
      </SettleBanner>
      <CopyField id='secret-once' value={value} label={label} />
    </SettleDialogShell>
  );
}
