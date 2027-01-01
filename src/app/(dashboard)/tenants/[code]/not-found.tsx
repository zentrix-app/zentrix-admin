import Link from 'next/link';
import { StatusNotice } from '@/components/layout/status-notice';
import { ZButton } from '@/components/zentrix/primitives';
import { ADMIN_ROUTES } from '@/config/admin-nav-config';

export default function TenantNotFound() {
  return (
    <StatusNotice
      icon='search'
      title='Không tìm thấy sàn này'
      detail='Mã sàn không đúng, hoặc tài khoản của bạn chưa được giao sàn này.'
      action={
        <ZButton asChild>
          <Link href={ADMIN_ROUTES.tenants}>Về danh sách sàn</Link>
        </ZButton>
      }
    />
  );
}
