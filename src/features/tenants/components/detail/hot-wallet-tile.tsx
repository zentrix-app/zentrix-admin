'use client';

import { Icons } from '@/components/icons';
import type { HotWalletBalanceDto } from '@/features/payout/api/types';
import { formatAmount } from '@/lib/format-number';
import { HealthLevel, type TenantDto, type TenantSignal } from '../../api/types';
import { HOT_WALLET_FORBIDDEN, HOT_WALLET_FORBIDDEN_WHY } from '../../constants';
import { useHotWallet } from '../../hooks/use-hot-wallet';
import { HotWalletState } from '../../utils/hot-wallet-state';
import { ConnectionTile } from './connection-tile';

const GAS_DIGITS = 3;

const LOADING_SIGNAL: TenantSignal = { level: HealthLevel.INFO, label: 'Đang đọc số dư…' };

const STATE_SIGNAL: Record<HotWalletState, TenantSignal> = {
  [HotWalletState.NOT_OPEN]: { level: HealthLevel.NONE, label: 'Chưa mở sàn' },
  [HotWalletState.FORBIDDEN]: {
    level: HealthLevel.NONE,
    label: HOT_WALLET_FORBIDDEN,
    hint: HOT_WALLET_FORBIDDEN_WHY
  },
  [HotWalletState.LOADING]: LOADING_SIGNAL,
  [HotWalletState.ERROR]: {
    level: HealthLevel.DOWN,
    label: 'Không đọc được',
    hint: 'Backend hoặc chain RPC lỗi'
  },
  // Replaced by the balance as soon as there is one
  [HotWalletState.READY]: LOADING_SIGNAL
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
  const { state, balance } = useHotWallet(tenant);
  const ready = state === HotWalletState.READY && balance;
  return (
    <ConnectionTile
      tile={{
        key: 'wallet',
        title: 'Ví nóng',
        icon: <Icons.zWallet size={16} />,
        signal: ready ? balanceSignal(balance) : STATE_SIGNAL[state]
      }}
    />
  );
}
