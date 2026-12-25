'use client';

import * as React from 'react';
import { Icons } from '@/components/icons';
import { Skeleton } from '@/components/ui/skeleton';
import { ZButton, ZTable, ZTd, ZTh } from '@/components/zentrix/primitives';
import { PanelError } from '@/features/tenants/components/detail/panel-error';
import { useWalletLedger } from '@/features/wallet/api/account-queries';
import type { LedgerEntryDto, WalletRef } from '@/features/wallet/api/types';
import { ledgerLabel, ledgerReason } from '@/features/wallet/constants';
import { ZModal } from '@/features/withdrawals/components/z-modal';
import { formatDecimal, toMicro, ZERO_MICRO } from '@/lib/decimal';
import { apiErrorMessage } from '@/lib/api-error';
import { EMPTY_CELL } from '../constants';

const vnDateTime = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Ho_Chi_Minh',
  dateStyle: 'short',
  timeStyle: 'medium'
});

function MoneyCell({ change, after }: { change: string; after: string }) {
  const untouched = toMicro(change) === ZERO_MICRO;
  return (
    <ZTd align='right'>
      <div className={untouched ? 'text-z-muted' : 'font-semibold'}>
        {untouched ? EMPTY_CELL : formatDecimal(change, true)}
      </div>
      <div className='text-z-muted text-[11px]'>còn {formatDecimal(after)}</div>
    </ZTd>
  );
}

function LedgerTable({ entries }: { entries: LedgerEntryDto[] }) {
  return (
    <ZTable>
      <thead>
        <tr>
          <ZTh>Thời gian</ZTh>
          <ZTh>Loại</ZTh>
          <ZTh align='right'>Chờ đối soát</ZTh>
          <ZTh align='right'>Khả dụng</ZTh>
          <ZTh align='right'>Đang rút</ZTh>
          <ZTh>Mã tham chiếu</ZTh>
        </tr>
      </thead>
      <tbody>
        {entries.map((e) => (
          <tr key={e.id}>
            <ZTd className='text-z-muted text-[12px]'>
              {vnDateTime.format(new Date(e.createdAt))}
            </ZTd>
            <ZTd className='max-w-[220px] min-w-[160px] whitespace-normal'>
              {ledgerLabel(e.type)}
              {e.reason && (
                <div className='text-z-muted text-[11px] break-words'>{ledgerReason(e.reason)}</div>
              )}
            </ZTd>
            <MoneyCell change={e.heldChange} after={e.heldAfter} />
            <MoneyCell change={e.availableChange} after={e.availableAfter} />
            <MoneyCell change={e.pendingChange} after={e.pendingAfter} />
            <ZTd
              className='text-z-muted max-w-[180px] truncate font-mono text-[11px]'
              title={e.reference}
            >
              {e.reference}
            </ZTd>
          </tr>
        ))}
      </tbody>
    </ZTable>
  );
}

interface LedgerDialogProps {
  walletRef: WalletRef;
  memberName: string;
  onClose: () => void;
}

export function LedgerDialog({ walletRef, memberName, onClose }: LedgerDialogProps) {
  const [page, setPage] = React.useState(1);
  const { data, error, isFetching, refetch } = useWalletLedger(walletRef, page);
  const totalPages = Math.max(1, data?.totalPages ?? 1);

  return (
    <ZModal
      open
      onOpenChange={(open) => !open && onClose()}
      tone='neu'
      icon={<Icons.page className='size-4' />}
      title={`Sổ cái ví của ${memberName}`}
      subtitle={data ? `${data.total} dòng, mới nhất trước` : 'Đang tải…'}
      className='max-w-[1040px]'
      footer={
        <>
          <span className='text-z-muted mr-auto text-[12px]'>
            Trang {page}/{totalPages}
          </span>
          <ZButton size='sm' disabled={page <= 1 || isFetching} onClick={() => setPage(page - 1)}>
            Trang trước
          </ZButton>
          <ZButton
            size='sm'
            disabled={page >= totalPages || isFetching}
            onClick={() => setPage(page + 1)}
          >
            Trang sau
          </ZButton>
        </>
      }
    >
      {error ? (
        <PanelError
          title='Không tải được sổ cái'
          detail={apiErrorMessage(error, 'Có lỗi khi tải dữ liệu')}
          onRetry={() => refetch()}
          retrying={isFetching}
        />
      ) : !data ? (
        <Skeleton className='h-48 w-full' />
      ) : data.items.length === 0 ? (
        <p className='text-z-muted m-0 py-6 text-center text-[13px]'>Ví chưa có giao dịch nào.</p>
      ) : (
        <LedgerTable entries={data.items} />
      )}
    </ZModal>
  );
}
