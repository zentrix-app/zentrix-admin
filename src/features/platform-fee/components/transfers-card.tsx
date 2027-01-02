'use client';

import * as React from 'react';
import { toast } from 'sonner';
import { Skeleton } from '@/components/ui/skeleton';
import { LoadErrorCard } from '@/components/zentrix/load-error';
import { ZCard, ZCardHeader, ZTable, ZTd, ZTh } from '@/components/zentrix/primitives';
import { ReasonDialog } from '@/components/zentrix/reason-dialog';
import { ZPager } from '@/components/zentrix/z-pager';
import type { ExplorerChain } from '@/features/payout/components/tx-hash-link';
import { formatDecimal } from '@/lib/decimal';
import { hasFailed } from '@/lib/query-group';
import { usePlatformTransfers, useVoidTransfer } from '../api/queries';
import type { PlatformTransferDto } from '../api/types';
import { MONEY_UNIT } from '../constants';
import { platformFeeErrorText } from '../lib/error-text';
import { TransferRow } from './transfer-row';

const COLUMNS = 6;

// Transfers out of the treasury that an admin recorded; a mistyped one is voided, never edited
export function TransfersCard({ explorer }: { explorer?: ExplorerChain }) {
  const [page, setPage] = React.useState(1);
  const [asked, setAsked] = React.useState<PlatformTransferDto | null>(null);
  const list = usePlatformTransfers(page);
  const voidTransfer = useVoidTransfer();
  const { data } = list;

  const runVoid = async (transfer: PlatformTransferDto, reason: string) => {
    try {
      await voidTransfer.mutateAsync({ id: transfer.id, reason });
      toast.success(`Đã huỷ lần chuyển ${formatDecimal(transfer.amountUsd)} ${MONEY_UNIT}`);
    } catch (err) {
      toast.error(platformFeeErrorText(err, 'Chưa huỷ được lần chuyển'));
    }
    setAsked(null);
  };

  if (hasFailed(list)) return <LoadErrorCard title='Không tải được các lần chuyển' query={list} />;
  if (!data) return <Skeleton className='h-48 w-full rounded-[20px]' />;
  return (
    <ZCard aria-label='Các lần chuyển'>
      <ZCardHeader
        title='Các lần chuyển'
        subtitle='Tiền đã chuyển từ treasury sang ví riêng của Zentrix, do quản trị viên ghi lại. Giờ Việt Nam.'
      />
      <ZTable cards wrapperClassName='mt-3' aria-busy={list.isPlaceholderData || undefined}>
        <thead>
          <tr>
            <ZTh>Chuyển lúc</ZTh>
            <ZTh align='right'>Số tiền (USD)</ZTh>
            <ZTh>Ví nhận</ZTh>
            <ZTh>Giao dịch</ZTh>
            <ZTh>Ghi chú</ZTh>
            <ZTh align='right'>
              <span className='sr-only'>Thao tác</span>
            </ZTh>
          </tr>
        </thead>
        <tbody>
          {data.items.length === 0 && (
            <tr>
              <ZTd
                slot='full'
                colSpan={COLUMNS}
                className='text-z-muted py-10 text-center text-[13px]'
              >
                Chưa ghi lần chuyển nào.
              </ZTd>
            </tr>
          )}
          {data.items.map((t) => (
            <TransferRow key={t.id} transfer={t} explorer={explorer} onVoid={setAsked} />
          ))}
        </tbody>
      </ZTable>
      <ZPager
        page={data.page}
        totalPages={data.totalPages}
        total={data.total}
        noun='lần chuyển'
        disabled={list.isPlaceholderData}
        onPageChange={setPage}
      />
      {asked && (
        <ReasonDialog
          title={`Huỷ lần chuyển ${formatDecimal(asked.amountUsd)} ${MONEY_UNIT}?`}
          description='Chỉ huỷ khi ghi nhầm. Số tiền được cộng lại vào số dư ví Zentrix. Giao dịch trên blockchain không bị đảo lại.'
          confirmLabel='Huỷ lần chuyển'
          placeholder='Ví dụ: ghi nhầm số tiền, sẽ ghi lại'
          pending={voidTransfer.isPending}
          onConfirm={(reason) => void runVoid(asked, reason)}
          onClose={() => setAsked(null)}
        />
      )}
    </ZCard>
  );
}
