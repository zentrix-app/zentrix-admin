import PageContainer from '@/components/layout/page-container';
import { TenantsView } from '@/features/tenants/components/list/tenants-view';

export default function TenantsPage() {
  return (
    <PageContainer
      pageEyebrow='Mỗi sàn là một tenant riêng: đăng nhập, dữ liệu lệnh và ví tách biệt'
      pageTitle='Sàn đối tác'
    >
      <TenantsView />
    </PageContainer>
  );
}
