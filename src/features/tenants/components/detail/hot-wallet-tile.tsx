'use client';

import { Icons } from '@/components/icons';
import { useHotWalletBalance } from '@/features/payout/api/queries';
import type { HotWalletBalanceDto } from '@/features/payout/api/types';
import { formatAmount } from '@/lib/format-number';
import { HealthLevel, TenantStatus, type TenantDto, type TenantSignal } from '../../api/types';
import { ConnectionTile } from './connection-tile';

const GAS_DIGITS = 3;

const NOT_OPEN_SIGNAL: TenantSignal = { level: HealthLevel.NONE, label: 'Chưa mở sàn' };
const LOADING_SIGNAL: TenantSignal = { level: HealthLevel.INFO, label: 'Đang đọc số dư…' };
const ERROR_SIGNAL: TenantSignal = {
  level: HealthLevel.DOWN,
  label: 'Không đọc được',
  hint: 'Backend hoặc chain RPC lỗi'
};

function balanceSignal(balance: HotWalletBalanceDto): TenantSignal {
  return {
    level: HealthLevel.OK,
    label: `${formatAmount(balance.usdt)} USDT`,
    hint: `Gas ${formatAmount(balance.gasBnb, GAS_DIGITS)} BNB · ${balance.network}`
  };
}

// Client tile so the server-rendered connection card can show the live balance
export function HotWalletTile({ tenant }: { tenant: TenantDto }) {
  const isOpen = tenant.status !== TenantStatus.SETUP;
  const { data, isError } = useHotWalletBalance(isOpen);
  const signal = !isOpen
    ? NOT_OPEN_SIGNAL
    : isError
      ? ERROR_SIGNAL
      : data
        ? balanceSignal(data)
        : LOADING_SIGNAL;
  return (
    <ConnectionTile
      tile={{
        key: 'wallet',
        title: 'Ví nóng',
        icon: <Icons.zWallet size={16} />,
        signal,
        action: 'Nạp gas'
      }}
    />
  );
}
