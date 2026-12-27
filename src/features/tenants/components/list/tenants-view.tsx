'use client';

import { useTenants } from '../../api/queries';
import { apiErrorMessage } from '@/lib/api-error';
import { PanelError } from '../detail/panel-error';
import { PanelLoading } from '../detail/panel-loading';
import { inScope, useTenantScope } from '../../tenant-scope';
import { TenantListCard } from './tenant-list-card';

export function TenantsView() {
  const { scope } = useTenantScope();
  const { data, error, isPending, isFetching, refetch } = useTenants();
  if (isPending) return <PanelLoading label='Đang tải danh sách sàn' />;
  if (error) {
    return (
      <PanelError
        title='Không tải được danh sách sàn'
        detail={apiErrorMessage(error, 'Có lỗi khi tải dữ liệu')}
        onRetry={() => refetch()}
        retrying={isFetching}
      />
    );
  }
  return <TenantListCard tenants={data.filter((t) => inScope(scope, t.code))} />;
}
