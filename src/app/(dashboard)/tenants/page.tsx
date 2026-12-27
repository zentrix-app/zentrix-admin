import PageContainer from '@/components/layout/page-container';
import { AddTenantButton } from '@/features/tenants/components/list/add-tenant-button';
import { TenantsView } from '@/features/tenants/components/list/tenants-view';

export default function TenantsPage() {
  return (
    <PageContainer pageTitle='Sàn đối tác' pageHeaderAction={<AddTenantButton />}>
      <TenantsView />
    </PageContainer>
  );
}
