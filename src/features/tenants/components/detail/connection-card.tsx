import { Icons } from '@/components/icons';
import { ZCard, ZCardBody, ZCardHeader } from '@/components/zentrix/primitives';
import type { TenantDto } from '../../api/types';
import { ConnectionTile, type ConnectionTileData } from './connection-tile';
import { HotWalletTile } from './hot-wallet-tile';

function buildTiles(t: TenantDto): ConnectionTileData[] {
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
    }
  ];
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
            <ConnectionTile key={tile.key} tile={tile} />
          ))}
          <HotWalletTile tenant={tenant} />
        </div>
      </ZCardBody>
    </ZCard>
  );
}
