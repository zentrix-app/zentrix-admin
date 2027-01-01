'use client';

import * as React from 'react';
import { toast } from 'sonner';
import { Icons } from '@/components/icons';
import { ZNote } from '@/components/zentrix/primitives';
import { ZConfirm } from '@/components/zentrix/z-confirm';
import { ReasonField, reasonValid } from '@/features/wallet/components/reason-field';
import { formatDecimal } from '@/lib/decimal';
import { useReleaseSettlement, useSolvency } from '../api/queries';
import type { SettlementDto } from '../api/types';
import { settlementErrorText } from '../lib/error-text';
import { vaultShortfall } from '../lib/money';
import { mismatchDays } from '../lib/statement-mismatch';
import { ReconciliationLink } from './reconciliation-link';
import { ReleaseSummary } from './release-summary';

function Warning({ children }: { children: React.ReactNode }) {
  return (
    <ZNote role='alert' className='border-z-warn-soft bg-z-warn-soft text-z-warn-text'>
      <Icons.alertCircle className='size-4 shrink-0' aria-hidden='true' />
      <div className='min-w-0'>{children}</div>
    </ZNote>
  );
}

// Members may withdraw at once, so an empty vault only delays them
export function VaultShortNote({ missingUsd }: { missingUsd: string }) {
  return (
    <Warning>
      Sau khi giải ngân, vault thiếu {formatDecimal(missingUsd)} USDT so với số thành viên có thể
      rút. Lệnh rút sẽ xếp hàng chờ đến khi vault được nạp thêm.
    </Warning>
  );
}

export function MismatchNote({ days }: { days: string[] }) {
  return (
    <Warning>
      <p className='m-0'>
        Sao kê khác lệnh đã ghi nhận{days.length ? ' ở các ngày:' : ' ở một số ngày của kỳ.'}
      </p>
      {days.length > 0 && (
        <ul className='my-1.5 flex list-none flex-wrap gap-x-4 gap-y-2 p-0 pointer-coarse:gap-y-6 pointer-coarse:py-3'>
          {days.map((day) => (
            <li key={day}>
              <ReconciliationLink day={day} newTab />
            </li>
          ))}
        </ul>
      )}
      <p className='m-0'>Nếu vẫn giải ngân, hãy ghi lý do. Lý do được lưu vào nhật ký.</p>
    </Warning>
  );
}

interface ReleaseDialogProps {
  settlement: SettlementDto;
  // "kỳ đến 20/12/2026 của Acme"
  label: string;
  onClose: () => void;
}

// Last look before members can withdraw the money; mount it only while open
export function ReleaseDialog({ settlement: s, label, onClose }: ReleaseDialogProps) {
  const release = useReleaseSettlement();
  const solvency = useSolvency();
  const [days, setDays] = React.useState<string[]>();
  const [reason, setReason] = React.useState('');
  const missingUsd = vaultShortfall(solvency.data, s.release);

  const confirm = async () => {
    try {
      await release.mutateAsync({ id: s.id, overrideReason: days && reason.trim() });
      toast.success(`Đã giải ngân ${label}`);
    } catch (err) {
      const differing = mismatchDays(err);
      if (differing) return setDays(differing);
      toast.error(settlementErrorText(err, 'Chưa giải ngân được'));
    }
    onClose();
  };

  return (
    <ZConfirm
      open
      onOpenChange={(open) => !open && onClose()}
      title={`Duyệt và giải ngân ${label}?`}
      description='Hãy chắc chắn tiền của sàn đã về đủ. Sau khi duyệt, thành viên rút được ngay và không đảo lại được.'
      confirmLabel={days ? 'Vẫn giải ngân' : 'Duyệt và giải ngân'}
      confirmDisabled={!!days && !reasonValid(reason)}
      pending={release.isPending}
      onConfirm={() => void confirm()}
    >
      <ReleaseSummary settlement={s} />
      {missingUsd && <VaultShortNote missingUsd={missingUsd} />}
      {days && (
        <>
          <MismatchNote days={days} />
          <ReasonField
            id='release-reason'
            value={reason}
            onChange={setReason}
            placeholder='Ví dụ: sàn đã xác nhận số liệu hệ thống là đúng'
            disabled={release.isPending}
          />
        </>
      )}
    </ZConfirm>
  );
}
