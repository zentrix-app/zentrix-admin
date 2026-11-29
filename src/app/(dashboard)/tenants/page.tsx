import PageContainer from '@/components/layout/page-container';
import { tenantService } from '@/features/tenants/api/service';
import { TenantsOverview } from '@/features/tenants/components/list/tenants-overview';

export default async function TenantsPage() {
  const tenants = await tenantService.list();
  return (
    <PageContainer
      pageEyebrow='Mỗi sàn là một tenant riêng: đăng nhập, dữ liệu lệnh và ví tách biệt'
      pageTitle='Sàn đối tác'
    >
      <TenantsOverview tenants={tenants} />
    </PageContainer>
  );
}
