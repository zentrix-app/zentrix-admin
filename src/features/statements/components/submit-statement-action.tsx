'use client';

import { Icons } from '@/components/icons';
import { ZButton } from '@/components/zentrix/primitives';
import { Capability } from '@/features/team/capabilities';
import { useCurrentAdmin } from '@/features/team/hooks/use-current-admin';
import type { TenantDto } from '@/features/tenants/api/types';
import { useState } from 'react';
import { SubmitStatementDialog } from './submit-statement-dialog';

interface SubmitStatementActionProps {
  tenants: TenantDto[];
  defaultTenantId?: string;
}

// Header action of a broker's own account
export function SubmitStatementAction({ tenants, defaultTenantId }: SubmitStatementActionProps) {
  const { can } = useCurrentAdmin();
  const [open, setOpen] = useState(false);
  if (!can(Capability.SUBMIT_STATEMENT)) return null;
  return (
    <>
      <ZButton variant='primary' disabled={!tenants.length} onClick={() => setOpen(true)}>
        <Icons.upload /> Gửi sao kê
      </ZButton>
      {open && (
        <SubmitStatementDialog
          tenants={tenants}
          defaultTenantId={defaultTenantId}
          onClose={() => setOpen(false)}
        />
      )}
    </>
  );
}
