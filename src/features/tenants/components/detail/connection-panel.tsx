'use client';

import { DetailSkeleton } from '@/components/layout/page-skeletons';
import { LoadErrorCard } from '@/components/zentrix/load-error';
import { useCurrentAdmin } from '@/features/team/hooks/use-current-admin';
import { useTenantConnection } from '../../api/admin-queries';
import { missingParts } from '../../api/connection';
import { TenantStatus, type TenantDto } from '../../api/types';
import { ConnectionCard } from './connection-card';
import { DataForm } from './data-form';
import { HandoffCard } from './handoff-card';
import { MissingPartsNote } from './missing-parts-note';
import { SsoForm } from './sso-form';
import { WebhookCard } from './webhook-card';

function ConnectionSettings({ tenant }: { tenant: TenantDto }) {
  const { isSuperAdmin } = useCurrentAdmin();
  const query = useTenantConnection(tenant.id);
  const { data } = query;
  // The setup steps above already list these parts, and no server config can be running yet
  const listedInSetup = tenant.status === TenantStatus.SETUP && !tenant.lastTradeAt;
  if (!data) {
    if (!query.error) return <DetailSkeleton />;
    return <LoadErrorCard title='Không đọc được cấu hình kết nối' query={query} />;
  }
  return (
    <>
      {!listedInSetup && <MissingPartsNote parts={missingParts(data)} saved={!!data.updatedAt} />}
      <HandoffCard tenantName={tenant.name} connection={data} />
      <SsoForm tenantId={tenant.id} connection={data} canEdit={isSuperAdmin} />
      <WebhookCard
        tenantId={tenant.id}
        tenantName={tenant.name}
        connection={data}
        canEdit={isSuperAdmin}
      />
      <DataForm tenantId={tenant.id} connection={data} canEdit={isSuperAdmin} />
      {!isSuperAdmin && (
        <p className='text-z-muted m-0 text-[12px]'>
          Chỉ quản trị viên toàn quyền mới sửa được các mục này.
        </p>
      )}
    </>
  );
}

// Live health tiles on top, editable connection settings below
export function ConnectionPanel({ tenant }: { tenant: TenantDto }) {
  return (
    <>
      <ConnectionCard tenant={tenant} />
      <ConnectionSettings tenant={tenant} />
    </>
  );
}
