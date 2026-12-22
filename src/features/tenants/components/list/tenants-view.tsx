'use client';

import { useTenants } from '../../api/queries';
import { PanelError } from '../detail/panel-error';
import { PanelLoading } from '../detail/panel-loading';
import { TenantsOverview } from './tenants-overview';

export function TenantsView() {
  const { data, error, isPending, isFetching, refetch } = useTenants();
  if (isPending) return <PanelLoading label='Đang tải danh sách sàn' />;
  if (error) {
    return (
      <PanelError
        title='Không tải được danh sách sàn'
        detail={error.message}
        onRetry={() => refetch()}
        retrying={isFetching}
      />
    );
  }
  return <TenantsOverview tenants={data} />;
}
