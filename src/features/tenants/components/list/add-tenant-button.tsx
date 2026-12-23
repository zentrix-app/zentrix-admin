'use client';

import Link from 'next/link';
import { Icons } from '@/components/icons';
import { ZButton } from '@/components/zentrix/primitives';
import { ADMIN_ROUTES } from '@/config/admin-nav-config';
import { useCurrentAdmin } from '@/features/team/hooks/use-current-admin';

export function AddTenantButton() {
  const { isSuperAdmin } = useCurrentAdmin();
  if (!isSuperAdmin) return null;
  return (
    <ZButton asChild variant='primary'>
      <Link href={ADMIN_ROUTES.tenantNew}>
        <Icons.add className='size-4' /> Thêm sàn
      </Link>
    </ZButton>
  );
}
