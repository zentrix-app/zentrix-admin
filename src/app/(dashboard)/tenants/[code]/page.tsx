import { notFound } from 'next/navigation';
import PageContainer from '@/components/layout/page-container';
import { tenantService } from '@/features/tenants/api/service';
import { StatementStatus, TenantStatus } from '@/features/tenants/api/types';
import { SetupNotice } from '@/features/tenants/components/detail/setup-notice';
import { TenantHead } from '@/features/tenants/components/detail/tenant-header';
import { TenantTabPanel } from '@/features/tenants/components/detail/tenant-tab-panel';
import { parseTenantTab, TenantTabs } from '@/features/tenants/components/detail/tenant-tabs';
import { firstParam, TENANT_TAB_PARAM } from '@/features/tenants/routes';

const ATTENTION_STATEMENTS = new Set([StatementStatus.PARTIAL, StatementStatus.FAILED]);

interface TenantDetailPageProps {
  params: Promise<{ code: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function TenantDetailPage({ params, searchParams }: TenantDetailPageProps) {
  const [{ code }, query] = await Promise.all([params, searchParams]);
  const tenant = await tenantService.get(code);
  if (!tenant) notFound();

  const statements = await tenantService.statements(code);
  const tab = parseTenantTab(firstParam(query[TENANT_TAB_PARAM]));
  const alerts = statements.filter((s) => ATTENTION_STATEMENTS.has(s.status)).length;

  // Head is custom: the logo tile spans the title and subtitle, which PageContainer props can't express
  return (
    <PageContainer>
      <TenantHead tenant={tenant} />
      <TenantTabs code={tenant.code} active={tab} statementAlerts={alerts} />
      {tenant.status === TenantStatus.SETUP && <SetupNotice tenant={tenant} />}
      <TenantTabPanel tab={tab} tenant={tenant} statements={statements} />
    </PageContainer>
  );
}
