'use client';

import * as React from 'react';
import { Icons } from '@/components/icons';
import { ZButton, ZCard, ZCardBody, ZIconTile } from '@/components/zentrix/primitives';
import { useCurrentAdmin } from '@/features/team/hooks/use-current-admin';
import { Capability } from '@/features/team/capabilities';
import type { TenantDto } from '@/features/tenants/api/types';
import { MoveBranchDialog } from './move-branch-dialog';

interface BranchTransferCardProps {
  tenants: TenantDto[];
  // Preselected when one tenant is in scope
  tenantId?: string;
}

export function BranchTransferCard({ tenants, tenantId }: BranchTransferCardProps) {
  const { can } = useCurrentAdmin();
  const [open, setOpen] = React.useState(false);
  const canMove = can(Capability.MANAGE_TREE);
  return (
    <ZCard aria-label='Chuyển nhánh'>
      <ZCardBody className='gap-2.5 px-6 py-5 max-[760px]:px-4'>
        <div className='flex items-center gap-2.5'>
          <ZIconTile size='sm'>
            <Icons.zNetwork size={16} />
          </ZIconTile>
          <b className='text-sm font-bold'>Chuyển nhánh</b>
        </div>
        <p className='text-z-muted m-0 text-[11px]'>
          Trader không tự đổi được đại lý. Khi một F1 ngừng hợp tác, quản trị cấp cao chuyển toàn bộ
          F2 của người đó sang F1 khác cùng sàn.
        </p>
        {canMove && (
          <ZButton
            size='sm'
            className='self-start'
            disabled={!tenants.length}
            onClick={() => setOpen(true)}
          >
            Chuyển nhánh…
          </ZButton>
        )}
      </ZCardBody>
      {open && (
        <MoveBranchDialog tenants={tenants} tenantId={tenantId} onClose={() => setOpen(false)} />
      )}
    </ZCard>
  );
}
