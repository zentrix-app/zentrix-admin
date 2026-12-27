'use client';

import { useCurrentAdmin } from '@/features/team/hooks/use-current-admin';
import { apiErrorMessage } from '@/lib/api-error';
import { useTenantConnection } from '../../api/admin-queries';
import { missingParts } from '../../api/connection';
import type { TenantDto } from '../../api/types';
import { ConnectionCard } from './connection-card';
import { DataForm } from './data-form';
import { MissingPartsNote } from './missing-parts-note';
import { PanelError } from './panel-error';
import { PanelLoading } from './panel-loading';
import { SsoForm } from './sso-form';
import { WebhookCard } from './webhook-card';

function ConnectionSettings({ tenant }: { tenant: TenantDto }) {
  const { isSuperAdmin } = useCurrentAdmin();
  const { data, error, isFetching, refetch } = useTenantConnection(tenant.id);
  if (error) {
    return (
      <PanelError
        title='Không đọc được cấu hình kết nối'
        detail={apiErrorMessage(error, 'Có lỗi khi tải dữ liệu')}
        onRetry={() => refetch()}
        retrying={isFetching}
      />
    );
  }
  if (!data) return <PanelLoading label='Đang tải cấu hình kết nối' />;
  return (
    <>
      <MissingPartsNote parts={missingParts(data)} saved={!!data.updatedAt} />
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
