'use client';

import * as React from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import { ZCard, ZCardBody, ZCardHeader, ZKv } from '@/components/zentrix/primitives';
import type { HotWalletBalanceDto } from '@/features/payout/api/types';
import { formatAmount } from '@/lib/format-number';
import { apiErrorMessage } from '@/lib/api-error';
import type { TenantDto } from '../../api/types';
import { HOT_WALLET_FORBIDDEN, HOT_WALLET_FORBIDDEN_WHY } from '../../constants';
import { useHotWallet } from '../../hooks/use-hot-wallet';
import { HotWalletState } from '../../utils/hot-wallet-state';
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

function Note({ children }: { children: React.ReactNode }) {
  return <p className='text-z-muted m-0 text-[13px]'>{children}</p>;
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

// Live balance from payout-svc; skipped while the tenant is set up or the admin may not read it
export function HotWalletCard({ tenant }: { tenant: TenantDto }) {
  const { state, balance, error, retry, retrying } = useHotWallet(tenant);

  const body: Record<HotWalletState, React.ReactNode> = {
    [HotWalletState.NOT_OPEN]: <Note>Ví nóng được dùng khi mở sàn cho đại lý.</Note>,
    [HotWalletState.FORBIDDEN]: (
      <Note>
        {HOT_WALLET_FORBIDDEN}. {HOT_WALLET_FORBIDDEN_WHY}.
      </Note>
    ),
    [HotWalletState.LOADING]: <BalanceSkeleton />,
    [HotWalletState.ERROR]: (
      <PanelError
        title='Không đọc được số dư ví nóng'
        detail={apiErrorMessage(error, 'Có lỗi khi tải dữ liệu')}
        onRetry={retry}
        retrying={retrying}
      />
    ),
    [HotWalletState.READY]: balance && <BalanceRows balance={balance} />
  };

  return (
    <ZCard aria-label='Ví nóng'>
      <ZCardHeader title='Ví nóng' />
      <ZCardBody className='gap-4'>{body[state]}</ZCardBody>
    </ZCard>
  );
}
