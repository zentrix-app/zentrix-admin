import { ZCard, ZCardBody, ZCardHeader } from '@/components/zentrix/primitives';
import type { TenantDto } from '../../api/types';
import { TenantTab, tenantDetailHref } from '../../routes';
import { ConnectionTile } from './connection-tile';
import { HotWalletTile } from './hot-wallet-tile';

export function ConnectionCard({ tenant }: { tenant: TenantDto }) {
  return (
    <ZCard aria-label='Kết nối' className='h-full'>
      <ZCardHeader title='Kết nối với sàn' />
      <ZCardBody className='pt-2 pb-3'>
        <ConnectionTile title='Đăng nhập SSO' signal={tenant.sso} />
        <ConnectionTile title='Webhook lệnh' signal={tenant.webhook} />
        <ConnectionTile
          title='Sao kê hằng ngày'
          signal={tenant.statement}
          href={tenantDetailHref(tenant.code, TenantTab.STATEMENTS)}
        />
        <HotWalletTile tenant={tenant} />
      </ZCardBody>
    </ZCard>
  );
}
