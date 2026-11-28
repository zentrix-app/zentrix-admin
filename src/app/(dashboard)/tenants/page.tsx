import PageContainer from '@/components/layout/page-container';
import { SetF0Form } from '@/features/tenants/components/set-f0-form';
import { TenantList } from '@/features/tenants/components/tenant-list';
import { DEFAULT_TENANTS } from '@/features/tenants/constants';

export default function AdminTenantsPage() {
  return (
    <PageContainer
      pageEyebrow='HẠ TẦNG ĐỐI TÁC'
      pageTitle='Quản Trị Tenant & Gán F0 Master'
      pageDescription='Thiết lập liên kết sàn giao dịch, tỷ lệ chia sẻ hoa hồng và bảo vệ cấu trúc affiliate.'
    >
      <div className='space-y-6'>
        <TenantList tenants={DEFAULT_TENANTS} />
        <SetF0Form />
      </div>
    </PageContainer>
  );
}
