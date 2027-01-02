'use client';

import Link from 'next/link';
import { zText, zTouchText } from '@/components/zentrix/primitives';
import { Capability } from '@/features/team/capabilities';
import { useCurrentAdmin } from '@/features/team/hooks/use-current-admin';
import { TenantTab, tenantDetailHref } from '@/features/tenants/routes';
import { cn } from '@/lib/utils';

// Way from the settlement settings of a broker to its fee table
export function PlatformFeeLink({ tenantCode }: { tenantCode: string }) {
  const { can } = useCurrentAdmin();
  if (!can(Capability.MANAGE_PLATFORM_FEE)) return null;
  return (
    <p className='text-z-muted m-0 text-[12px]'>
      Phí Zentrix trừ vào tiền sàn trả trước khi chia.{' '}
      <Link
        href={tenantDetailHref(tenantCode, TenantTab.FEES)}
        className={cn(zText.link, zTouchText)}
      >
        Cài phí theo lot
      </Link>
    </p>
  );
}
