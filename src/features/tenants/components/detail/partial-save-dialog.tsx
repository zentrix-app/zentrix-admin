'use client';

import { Icons } from '@/components/icons';
import { ZButton } from '@/components/zentrix/primitives';
import { SettleDialogShell } from '@/features/withdrawals/components/settle-dialog-shell';
import type { ConnectionPart } from '../../api/connection';
import { MissingPartsNote } from './missing-parts-note';

interface PartialSaveDialogProps {
  parts: ConnectionPart[];
  saved: boolean;
  busy: boolean;
  onConfirm: () => void;
  onClose: () => void;
}

// Saving part of the connection can cut off a broker that still runs on server config
export function PartialSaveDialog({
  parts,
  saved,
  busy,
  onConfirm,
  onClose
}: PartialSaveDialogProps) {
  return (
    <SettleDialogShell
      open
      onOpenChange={(open) => !open && !busy && onClose()}
      tone='down'
      icon={<Icons.alertCircle className='size-4' />}
      title='Lưu khi kết nối còn thiếu?'
      subtitle='Kiểm tra trước để không làm gián đoạn dữ liệu của sàn'
      actions={
        <>
          <ZButton onClick={onClose} disabled={busy}>
            Quay lại
          </ZButton>
          <ZButton variant='primary' onClick={onConfirm} disabled={busy}>
            {busy && <Icons.spinner className='size-4 animate-spin' />}
            Vẫn lưu
          </ZButton>
        </>
      }
    >
      <MissingPartsNote parts={parts} saved={saved} />
    </SettleDialogShell>
  );
}
