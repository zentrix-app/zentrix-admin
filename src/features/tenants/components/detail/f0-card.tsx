'use client';

import * as React from 'react';
import Link from 'next/link';
import { Icons } from '@/components/icons';
import {
  ZAvatar,
  ZButton,
  ZCard,
  ZCardBody,
  ZCardHeader,
  ZKv,
  ZPill,
  zText
} from '@/components/zentrix/primitives';
import { Capability } from '@/features/team/capabilities';
import { useCurrentAdmin } from '@/features/team/hooks/use-current-admin';
import { cn } from '@/lib/utils';
import type { TenantDto, TenantF0Dto } from '../../api/types';
import { EMPTY_VALUE, F0_SUPER_ADMIN_ONLY } from '../../constants';
import { TenantTab, tenantDetailHref } from '../../routes';
import { formatDate } from '../../utils/format';
import { ReplaceF0Dialog } from './replace-f0-dialog';

const KV_LABEL = 'text-[12px]';

function F0Empty({ code, hideAssign }: { code: string; hideAssign?: boolean }) {
  const { admin, isSuperAdmin } = useCurrentAdmin();
  return (
    <div className='flex flex-1 flex-col items-start gap-3'>
      <p className='text-z-muted m-0 text-[13px]'>Sàn chưa có tổng đại lý F0.</p>
      {!hideAssign && admin && !isSuperAdmin && (
        <p className='text-z-muted m-0 text-[12px]'>{F0_SUPER_ADMIN_ONLY}.</p>
      )}
      {!hideAssign && isSuperAdmin && (
        <ZButton asChild size='sm'>
          <Link href={tenantDetailHref(code, TenantTab.TREE)}>
            <Icons.zUserPlus size={16} /> Gán F0
          </Link>
        </ZButton>
      )}
    </div>
  );
}

function ReplaceF0Action({ tenant, f0 }: { tenant: TenantDto; f0: TenantF0Dto }) {
  const { can } = useCurrentAdmin();
  const [open, setOpen] = React.useState(false);
  if (!can(Capability.MANAGE_TREE)) return null;
  return (
    <>
      <ZButton size='sm' className='self-start' onClick={() => setOpen(true)}>
        <Icons.refresh /> Thay F0…
      </ZButton>
      {open && <ReplaceF0Dialog tenant={tenant} current={f0} onClose={() => setOpen(false)} />}
    </>
  );
}

interface F0CardProps {
  tenant: TenantDto;
  // Overrides tenant.f0, e.g. with the F0 read from the real tree
  f0?: TenantF0Dto;
  // Hide the assign link when the assign form is already on screen
  hideAssign?: boolean;
}

export function F0Card({ tenant, f0 = tenant.f0, hideAssign }: F0CardProps) {
  return (
    <ZCard aria-label='Tổng đại lý F0' className='h-full'>
      <ZCardHeader title='Tổng đại lý F0' action={<ZPill tone='neu'>1 sàn = 1 F0</ZPill>} />
      <ZCardBody className='gap-3.5'>
        {f0 ? (
          <>
            <div className='flex items-center gap-3'>
              <ZAvatar initials={f0.initials} tone={1} />
              <div className='min-w-0'>
                <div className='font-semibold'>{f0.name}</div>
                <div className='text-z-muted truncate text-[11px]'>{f0.email}</div>
              </div>
            </div>
            <div>
              <ZKv
                label={<span className={KV_LABEL}>Mã giới thiệu</span>}
                value={<span className={cn(zText.mono, 'font-bold')}>{f0.referralCode}</span>}
              />
              <ZKv
                label={<span className={KV_LABEL}>Mã khách bên sàn</span>}
                value={<span className={zText.mono}>{f0.brokerClientId}</span>}
              />
              <ZKv
                label={<span className={KV_LABEL}>Làm F0 từ</span>}
                value={
                  <span className='text-[12px]'>
                    {f0.since ? formatDate(f0.since) : EMPTY_VALUE}
                  </span>
                }
              />
            </div>
            <ReplaceF0Action tenant={tenant} f0={f0} />
          </>
        ) : (
          <F0Empty code={tenant.code} hideAssign={hideAssign} />
        )}
      </ZCardBody>
    </ZCard>
  );
}
