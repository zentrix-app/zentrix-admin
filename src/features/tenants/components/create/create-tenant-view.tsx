'use client';

import PageContainer from '@/components/layout/page-container';
import { DetailSkeleton } from '@/components/layout/page-skeletons';
import { ADMIN_ROUTES } from '@/config/admin-nav-config';
import { useCurrentAdmin } from '@/features/team/hooks/use-current-admin';
import { PanelError } from '../detail/panel-error';
import { TenantHeaderSlot } from '../shared/tenant-header-slot';
import { CreateTenantForm } from './create-tenant-form';

function CreateTenantGate() {
  const { admin, isSuperAdmin, isLoading } = useCurrentAdmin();
  if (isLoading) return <DetailSkeleton />;
  if (isSuperAdmin) return <CreateTenantForm />;
  return (
    <PanelError
      title={admin ? 'Bạn không có quyền thêm sàn' : 'Chưa đọc được quyền của tài khoản'}
      detail={admin ? 'Chỉ quản trị viên toàn quyền mới tạo được sàn mới.' : 'Hãy tải lại trang.'}
    />
  );
}

export function CreateTenantView() {
  return (
    <PageContainer
      pageTitle='Thêm sàn'
      pageDescription='Chỉ cần tên và mã, phần kết nối làm sau khi tạo'
    >
      <TenantHeaderSlot
        crumbs={[{ label: 'Sàn đối tác', href: ADMIN_ROUTES.tenants }, { label: 'Thêm sàn' }]}
      />
      <CreateTenantGate />
    </PageContainer>
  );
}
