'use client';

import { Skeleton } from '@/components/ui/skeleton';
import { ZCard, ZCardBody, ZCardHeader, ZKv } from '@/components/zentrix/primitives';
import { useHotWalletBalance } from '@/features/payout/api/queries';
import type { HotWalletBalanceDto } from '@/features/payout/api/types';
import { formatAmount } from '@/lib/format-number';
import { TenantStatus, type TenantDto } from '../../api/types';
import { ToastButton } from '../shared/toast-button';
import { PanelError } from './panel-error';

const SKELETON_ROWS = 4;
const GAS_DIGITS = 3;

function BalanceRows({ balance }: { balance: HotWalletBalanceDto }) {
  return (
    <>
      <div className='text-[13px]'>
        <ZKv label='Số dư' value={`${formatAmount(balance.usdt)} USDT`} />
        <ZKv label='Gas' value={`${formatAmount(balance.gasBnb, GAS_DIGITS)} BNB`} />
        <ZKv label='Mạng' value={balance.network} />
        <ZKv label='Lệnh chi đang theo dõi' value={`${balance.trackedCount} lệnh`} />
      </div>
      <p className='text-z-muted m-0 text-[12px]'>
        Ví nóng chung của hệ thống, đọc trực tiếp từ chain; chưa tách riêng theo sàn.
      </p>
    </>
  );
}

function BalanceSkeleton() {
  return (
    <div className='flex flex-col gap-3' aria-busy='true' aria-label='Đang đọc số dư ví nóng'>
      {Array.from({ length: SKELETON_ROWS }, (_, i) => (
        <Skeleton key={i} className='h-4 w-full' />
      ))}
    </div>
  );
}

// Live balance from payout-svc; skipped while the tenant is still being set up
export function HotWalletCard({ tenant }: { tenant: TenantDto }) {
  const isOpen = tenant.status !== TenantStatus.SETUP;
  const { data, error, isFetching, refetch } = useHotWalletBalance(isOpen);

  const body = !isOpen ? (
    <p className='text-z-muted m-0 text-[13px]'>Ví nóng được dùng khi mở sàn cho đại lý.</p>
  ) : error ? (
    <PanelError
      title='Không đọc được số dư ví nóng'
      detail={error.message}
      onRetry={() => refetch()}
      retrying={isFetching}
    />
  ) : data ? (
    <BalanceRows balance={data} />
  ) : (
    <BalanceSkeleton />
  );

  return (
    <ZCard aria-label='Ví nóng'>
      <ZCardHeader
        title='Ví nóng'
        action={
          <ToastButton size='sm' message='Nạp gas cho ví nóng' disabled={!data}>
            Nạp gas
          </ToastButton>
        }
      />
      <ZCardBody className='gap-4'>{body}</ZCardBody>
    </ZCard>
  );
}
