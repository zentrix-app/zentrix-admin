'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { PageShellSkeleton } from '@/components/layout/page-container';
import { StatusNotice } from '@/components/layout/status-notice';
import { ZButton } from '@/components/zentrix/primitives';
import { ADMIN_ROUTES, routeCapability } from '@/config/admin-nav-config';
import { useCurrentAdmin } from '../hooks/use-current-admin';

// Page guard for direct visits, by the right its nav entry needs; the backend enforces the same rule on every call
export function RouteGate({ children }: { children: React.ReactNode }) {
  const needed = routeCapability(usePathname());
  const { admin, can, isLoading, refetch } = useCurrentAdmin();
  if (!needed || can(needed)) return <>{children}</>;
  if (isLoading) return <PageShellSkeleton hasActions={false} />;
  return admin ? (
    <StatusNotice
      icon='lock'
      title='Tài khoản của bạn không mở được trang này'
      detail='Nếu cần, hãy nhờ quản trị cấp cao làm giúp.'
      action={
        <ZButton asChild>
          <Link href={ADMIN_ROUTES.dashboard}>Về trang Tổng quan</Link>
        </ZButton>
      }
    />
  ) : (
    <StatusNotice
      icon='lock'
      title='Chưa kiểm tra được quyền của bạn'
      detail='Máy chủ chưa trả lời. Hãy thử lại sau ít phút.'
      action={<ZButton onClick={() => void refetch()}>Thử lại</ZButton>}
    />
  );
}
