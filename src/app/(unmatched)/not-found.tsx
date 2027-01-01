import Link from 'next/link';
import { StatusNotice } from '@/components/layout/status-notice';
import { ZButton } from '@/components/zentrix/primitives';
import { ADMIN_ROUTES } from '@/config/admin-nav-config';

export default function PageNotFound() {
  return (
    <StatusNotice
      icon='search'
      title='Không tìm thấy trang này'
      detail='Địa chỉ không đúng hoặc trang đã được chuyển đi.'
      action={
        <ZButton asChild>
          <Link href={ADMIN_ROUTES.dashboard}>Về trang Tổng quan</Link>
        </ZButton>
      }
    />
  );
}
