import PageContainer from '@/components/layout/page-container';
import { TenantDetailView } from '@/features/tenants/components/detail/tenant-detail-view';
import { parseTenantTab } from '@/features/tenants/components/detail/tenant-tabs';
import { firstParam, TENANT_TAB_PARAM } from '@/features/tenants/routes';

interface TenantDetailPageProps {
  params: Promise<{ code: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function TenantDetailPage({ params, searchParams }: TenantDetailPageProps) {
  const [{ code }, query] = await Promise.all([params, searchParams]);
  const tab = parseTenantTab(firstParam(query[TENANT_TAB_PARAM]));
  // Head is custom: the logo tile spans the title and subtitle, which PageContainer props can't express
  return (
    <PageContainer>
      <TenantDetailView code={code} tab={tab} />
    </PageContainer>
  );
}
