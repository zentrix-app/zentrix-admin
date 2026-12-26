import { ZTenantMark } from '@/components/zentrix/primitives';
import { ADMIN_ROUTES } from '@/config/admin-nav-config';
import type { TenantDto } from '../../api/types';
import { formatDate } from '../../utils/format';
import { EntityHead } from '../shared/entity-head';
import { TenantHeaderSlot } from '../shared/tenant-header-slot';
import { TenantStatusPill } from '../shared/tenant-status';
import { TenantHeaderActions } from './tenant-header-actions';

function TenantSubtitle({ tenant }: { tenant: TenantDto }) {
  return (
    <>
      Mã <span className='font-mono'>{tenant.code}</span> · tenant từ {formatDate(tenant.createdAt)}
    </>
  );
}

// Shell crumbs plus the page head: logo tile, name, status and actions
export function TenantHead({ tenant }: { tenant: TenantDto }) {
  return (
    <>
      <TenantHeaderSlot
        crumbs={[
          { label: 'Vận hành' },
          { label: 'Sàn đối tác', href: ADMIN_ROUTES.tenants },
          { label: tenant.name }
        ]}
      />
      <EntityHead
        mark={<ZTenantMark initial={tenant.initial} tone={tenant.markTone} size='lg' />}
        title={tenant.name}
        badge={<TenantStatusPill status={tenant.status} />}
        subtitle={<TenantSubtitle tenant={tenant} />}
        actions={<TenantHeaderActions code={tenant.code} />}
      />
    </>
  );
}
