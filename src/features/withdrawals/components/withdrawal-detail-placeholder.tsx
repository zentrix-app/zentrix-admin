import { Icons } from '@/components/icons';
import { Skeleton } from '@/components/ui/skeleton';
import { ZCard, ZCardBody, ZIconTile } from '@/components/zentrix/primitives';
import { DETAIL_HEADER_CLASS } from './withdrawal-detail';

const STEP_KEYS = ['created', 'sent', 'chain'] as const;

// Detail card while the list loads, or when no row is selectable
export function WithdrawalDetailPlaceholder({ loading }: { loading: boolean }) {
  if (!loading) {
    return (
      <ZCard span={4} aria-label='Chi tiết lệnh rút' className='self-start'>
        <ZCardBody className='items-center gap-2 pt-8 text-center'>
          <ZIconTile tone='neu'>
            <Icons.zWallet className='size-4' />
          </ZIconTile>
          <b className='text-[13px] font-semibold'>Chưa chọn lệnh nào</b>
          <div className='text-z-muted text-[11px]'>
            Chọn một lệnh trong danh sách để xem tiến trình và thao tác.
          </div>
        </ZCardBody>
      </ZCard>
    );
  }
  return (
    <ZCard span={4} aria-label='Đang tải chi tiết' aria-busy='true' className='self-start'>
      <div className={DETAIL_HEADER_CLASS}>
        <div className='flex flex-col gap-1.5'>
          <Skeleton className='h-4 w-24' />
          <Skeleton className='h-3 w-36' />
        </div>
        <Skeleton variant='circle' className='h-6 w-20' />
      </div>
      <ZCardBody className='gap-4'>
        <div className='flex flex-col gap-1.5'>
          <Skeleton className='h-7 w-40' />
          <Skeleton className='h-3 w-48' />
        </div>
        <div className='flex flex-col gap-3'>
          {STEP_KEYS.map((key) => (
            <div key={key} className='flex gap-2.5'>
              <Skeleton variant='circle' className='size-5' />
              <div className='flex flex-col gap-1'>
                <Skeleton className='h-3 w-32' />
                <Skeleton className='h-2.5 w-24' />
              </div>
            </div>
          ))}
        </div>
        <Skeleton className='h-[66px] w-full rounded-[14px]' />
        <Skeleton className='h-10 w-full rounded-xl' />
        <Skeleton className='h-10 w-full rounded-xl' />
      </ZCardBody>
    </ZCard>
  );
}
