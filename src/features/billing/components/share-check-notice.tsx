import { Icons } from '@/components/icons';
import { ZButton, ZKv, ZNote } from '@/components/zentrix/primitives';
import { formatAmount } from '@/lib/format-number';
import { useShareCheck } from '../api/queries';
import { MONEY_UNIT } from '../constants';

const money = (value: number): string => `${formatAmount(value)} ${MONEY_UNIT}`;

// Warns when trades changed after the invoice was made; silent when the figures still agree
export function ShareCheckNotice({ invoiceId }: { invoiceId: string }) {
  const { data: check, isError, isFetching, refetch } = useShareCheck(invoiceId);
  if (isError) {
    return (
      <ZNote className='items-center'>
        <span className='text-z-text2 flex-1'>
          Chưa so được phần chia sẻ doanh thu với số liệu hiện tại.
        </span>
        <ZButton size='sm' onClick={() => void refetch()} disabled={isFetching}>
          Thử lại
        </ZButton>
      </ZNote>
    );
  }
  if (!check?.mismatch) return null;
  return (
    <ZNote role='status'>
      <Icons.warning className='text-z-warn-text mt-0.5 size-4 shrink-0' aria-hidden='true' />
      <div className='min-w-0 flex-1'>
        <p className='m-0 font-semibold'>Hoa hồng đã thay đổi sau khi lập hoá đơn</p>
        <p className='text-z-text2 m-0 mt-1 mb-2'>
          Có hoa hồng bị thu hồi hoặc thay đổi sau khi lập hoá đơn này. Hệ thống không tự điều chỉnh
          hoá đơn.
        </p>
        <ZKv label='Hoa hồng tính trên hoá đơn' value={money(check.billedBaseUsd)} />
        <ZKv label='Hoa hồng hiện tại' value={money(check.currentBaseUsd)} />
        <ZKv label='Chia sẻ đã tính' value={money(check.billedAmountUsd)} />
        <ZKv label='Chia sẻ theo số hiện tại' value={money(check.currentAmountUsd)} />
      </div>
    </ZNote>
  );
}
