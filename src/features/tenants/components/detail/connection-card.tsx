import * as React from 'react';
import { Icons } from '@/components/icons';
import { ZCard, ZCardBody, ZCardHeader, ZIconTile, ZPill } from '@/components/zentrix/primitives';
import { formatAmount } from '@/lib/format-number';
import { HealthLevel, type TenantDto, type TenantSignal } from '../../api/types';
import { EMPTY_VALUE, HEALTH_TONE } from '../../constants';
import { shortAddress } from '../../utils/format';
import { ToastButton } from '../shared/toast-button';

interface ConnectionTile {
  key: string;
  title: string;
  icon: React.ReactNode;
  signal: TenantSignal;
  action: string;
}

function walletSignal(t: TenantDto): TenantSignal {
  if (t.hotWalletUsdt === undefined) {
    return { level: HealthLevel.NONE, label: 'Chưa có ví', headline: 'Chưa có ví' };
  }
  const gas = t.hotWalletGasBnb === undefined ? EMPTY_VALUE : `${t.hotWalletGasBnb} BNB`;
  const address = t.hotWalletAddress ? ` · ${shortAddress(t.hotWalletAddress)}` : '';
  return {
    level: HealthLevel.OK,
    label: `${formatAmount(t.hotWalletUsdt)} USDT`,
    hint: `Gas ${gas}${address}`
  };
}

function buildTiles(t: TenantDto): ConnectionTile[] {
  return [
    {
      key: 'sso',
      title: 'Đăng nhập SSO',
      icon: <Icons.zShieldCheck size={16} />,
      signal: t.sso,
      action: 'Sửa'
    },
    {
      key: 'webhook',
      title: 'Webhook lệnh',
      icon: <Icons.zLink size={16} />,
      signal: t.webhook,
      action: 'Nhật ký'
    },
    {
      key: 'statement',
      title: 'Sao kê hằng ngày',
      icon: <Icons.zLayers size={16} />,
      signal: t.statement,
      action: 'Mở'
    },
    {
      key: 'wallet',
      title: 'Ví nóng',
      icon: <Icons.zWallet size={16} />,
      signal: walletSignal(t),
      action: 'Nạp gas'
    }
  ];
}

function Tile({ tile }: { tile: ConnectionTile }) {
  const { signal } = tile;
  const tone = HEALTH_TONE[signal.level];
  return (
    <div className='border-z-line bg-z-sunken flex min-w-0 flex-col gap-2.5 rounded-[16px] border p-[18px]'>
      <div className='flex items-center justify-between'>
        <ZIconTile size='sm' tone={tone}>
          {tile.icon}
        </ZIconTile>
        <ToastButton size='sm' message={`${tile.action} · ${tile.title}`}>
          {tile.action}
        </ToastButton>
      </div>
      <div>
        <div className='text-z-muted text-[11px]'>{tile.title}</div>
        <ZPill tone={tone} dot className='mt-1.5 h-[26px] text-[13px]'>
          {signal.headline ?? signal.label}
        </ZPill>
      </div>
      <div className='text-z-muted text-[11px]'>{signal.hint ?? EMPTY_VALUE}</div>
    </div>
  );
}

export function ConnectionCard({ tenant }: { tenant: TenantDto }) {
  return (
    <ZCard aria-label='Kết nối' className='h-full'>
      <ZCardHeader
        title='Kết nối với sàn'
        action={
          tenant.connectionCheckedAt && (
            <span className='text-z-muted text-[11px]'>
              Kiểm tra lần cuối {tenant.connectionCheckedAt}
            </span>
          )
        }
      />
      <ZCardBody>
        <div className='grid grid-cols-1 gap-3 min-[761px]:grid-cols-2'>
          {buildTiles(tenant).map((tile) => (
            <Tile key={tile.key} tile={tile} />
          ))}
        </div>
      </ZCardBody>
    </ZCard>
  );
}
