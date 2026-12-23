'use client';

import * as React from 'react';
import Link from 'next/link';
import { Icons } from '@/components/icons';
import PageContainer from '@/components/layout/page-container';
import { ZButton, ZCard, ZCardBody } from '@/components/zentrix/primitives';
import { ADMIN_ROUTES } from '@/config/admin-nav-config';
import { useCurrentAdmin } from '../hooks/use-current-admin';

function Notice({
  title,
  detail,
  action
}: {
  title: string;
  detail: string;
  action: React.ReactNode;
}) {
  return (
    <ZCard className='w-full max-w-md'>
      <ZCardBody className='items-center gap-3 py-10 text-center'>
        <Icons.lock className='text-z-muted size-6' aria-hidden='true' />
        <h1 className='m-0 text-[17px] font-bold'>{title}</h1>
        <p className='text-z-muted m-0 text-[13px]'>{detail}</p>
        {action}
      </ZCardBody>
    </ZCard>
  );
}

// Page guard for direct visits; the backend enforces the same rule on every call
export function SuperAdminGate({ children }: { children: React.ReactNode }) {
  const { isSuperAdmin, isLoading, isError, refetch } = useCurrentAdmin();
  if (isLoading) return <PageContainer isLoading>{null}</PageContainer>;
  if (isSuperAdmin) return <>{children}</>;
  const fallback = isError ? (
    <Notice
      title='Chưa kiểm tra được quyền của bạn'
      detail='Máy chủ chưa trả lời. Hãy thử lại sau ít phút.'
      action={<ZButton onClick={() => void refetch()}>Thử lại</ZButton>}
    />
  ) : (
    <Notice
      title='Trang này dành cho quản trị cấp cao'
      detail='Tài khoản vận hành không mở được trang này. Nếu cần, hãy nhờ quản trị cấp cao làm giúp.'
      action={
        <ZButton asChild>
          <Link href={ADMIN_ROUTES.dashboard}>Về trang Tổng quan</Link>
        </ZButton>
      }
    />
  );
  return (
    <PageContainer access={false} accessFallback={fallback}>
      {null}
    </PageContainer>
  );
}
