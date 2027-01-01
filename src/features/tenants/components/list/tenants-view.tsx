'use client';

import { KpiTableSkeleton } from '@/components/layout/page-skeletons';
import { LoadErrorCard } from '@/components/zentrix/load-error';
import { useTenants } from '../../api/queries';
import { TenantsOverview } from './tenants-overview';

export function TenantsView() {
  const query = useTenants();
  if (query.data) return <TenantsOverview tenants={query.data} />;
  if (query.error) return <LoadErrorCard title='Không tải được danh sách sàn' query={query} />;
  return <KpiTableSkeleton />;
}
