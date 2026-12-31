'use client';

import * as React from 'react';
import { toast } from 'sonner';
import { Icons } from '@/components/icons';
import { ZButton } from '@/components/zentrix/primitives';
import { ZConfirm } from '@/components/zentrix/z-confirm';
import { formatReportDay } from '@/lib/report-day';
import { useDeleteSettlement, useReleaseSettlement } from '../api/queries';
import { SettlementStatus, type SettlementDto } from '../api/types';
import { settlementErrorText } from '../lib/error-text';
import { canDelete, canRelease } from '../lib/money';
import { ReleaseSummary } from './release-summary';
import { SettlementPaymentDialog } from './settlement-payment-dialog';

enum Ask {
  PAY = 'PAY',
  RELEASE = 'RELEASE',
  DELETE = 'DELETE'
}

interface SettlementActionsProps {
  settlement: SettlementDto;
  tenantName: string;
}

// Super admins only; each button shows only while the backend would accept it
export function SettlementActions({ settlement: s, tenantName }: SettlementActionsProps) {
  const [ask, setAsk] = React.useState<Ask | null>(null);
  const release = useReleaseSettlement();
  const remove = useDeleteSettlement();
  if (s.status !== SettlementStatus.OPEN) return null;
  const releasable = canRelease(s);
  const close = () => setAsk(null);
  const label = `kỳ đến ${formatReportDay(s.lastDay)} của ${tenantName}`;

  const run = async (action: () => Promise<unknown>, done: string, failed: string) => {
    try {
      await action();
      toast.success(done);
    } catch (err) {
      toast.error(settlementErrorText(err, failed));
    }
    close();
  };

  return (
    <div className='flex flex-col gap-2'>
      {releasable ? (
        <>
          <ZButton variant='primary' onClick={() => setAsk(Ask.RELEASE)}>
            <Icons.check aria-hidden='true' /> Duyệt và giải ngân
          </ZButton>
          <p className='text-z-muted m-0 text-[11px]'>
            Sàn không còn nợ kỳ này. Hoa hồng chỉ được chia khi bạn duyệt.
          </p>
        </>
      ) : (
        <ZButton variant='primary' onClick={() => setAsk(Ask.PAY)}>
          <Icons.coin aria-hidden='true' /> Ghi khoản sàn trả
        </ZButton>
      )}
      {canDelete(s) && (
        <ZButton
          className='text-z-down-text border-z-down-soft hover:text-z-down-text'
          onClick={() => setAsk(Ask.DELETE)}
        >
          Xoá kỳ này
        </ZButton>
      )}
      {ask === Ask.PAY && (
        <SettlementPaymentDialog settlement={s} tenantName={tenantName} onClose={close} />
      )}
      <ZConfirm
        open={ask === Ask.RELEASE}
        onOpenChange={(open) => !open && close()}
        title={`Duyệt và giải ngân ${label}?`}
        description='Hãy chắc chắn tiền của sàn đã về đủ. Sau khi duyệt, thành viên rút được ngay và không đảo lại được.'
        confirmLabel='Duyệt và giải ngân'
        pending={release.isPending}
        onConfirm={() =>
          void run(() => release.mutateAsync(s.id), `Đã giải ngân ${label}`, 'Chưa giải ngân được')
        }
      >
        <ReleaseSummary settlement={s} />
      </ZConfirm>
      <ZConfirm
        open={ask === Ask.DELETE}
        onOpenChange={(open) => !open && close()}
        title={`Xoá ${label}?`}
        description='Các lệnh của kỳ trở lại trạng thái chưa vào kỳ nào và sẽ thuộc kỳ tạo sau. Không ai bị mất hoa hồng.'
        confirmLabel='Xoá kỳ'
        pending={remove.isPending}
        onConfirm={() =>
          void run(() => remove.mutateAsync(s.id), `Đã xoá ${label}`, 'Chưa xoá được kỳ')
        }
      />
    </div>
  );
}
