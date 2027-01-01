import { Icons } from '@/components/icons';
import { ZCard, ZCardBody, ZCardHeader } from '@/components/zentrix/primitives';
import type { TenantDto } from '../../api/types';
import { TenantTab, tenantDetailHref } from '../../routes';
import { ConnectionTile, type ConnectionTileData } from './connection-tile';
import { HotWalletTile } from './hot-wallet-tile';

function buildTiles(t: TenantDto): ConnectionTileData[] {
  return [
    {
      key: 'sso',
      title: 'Đăng nhập SSO',
      icon: <Icons.zShieldCheck size={16} />,
      signal: t.sso
    },
    {
      key: 'webhook',
      title: 'Webhook lệnh',
      icon: <Icons.zLink size={16} />,
      signal: t.webhook
    },
    {
      key: 'statement',
      title: 'Sao kê hằng ngày',
      icon: <Icons.zLayers size={16} />,
      signal: t.statement,
      action: { label: 'Mở', href: tenantDetailHref(t.code, TenantTab.STATEMENTS) }
    }
  ];
}

export function ConnectionCard({ tenant, className }: { tenant: TenantDto; className?: string }) {
  return (
    <ZCard aria-label='Kết nối' className={className}>
      <ZCardHeader title='Kết nối với sàn' />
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
