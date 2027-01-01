'use client';

import * as React from 'react';
import { toast } from 'sonner';
import { Icons } from '@/components/icons';
import { ZButton } from '@/components/zentrix/primitives';
import { apiErrorMessage } from '@/lib/api-error';
import { useUpdateTenant } from '../../api/admin-queries';
import { TenantBackendStatus, type TenantDto } from '../../api/types';
import { isNewTenant } from '../../utils/new-tenant';
import { TenantStatusDialog } from '../detail/tenant-status-dialog';

interface ActivateButtonProps {
  tenant: TenantDto;
  disabled?: boolean;
}

// One click for a tenant that never ran; one that already has data asks first
export function ActivateButton({ tenant, disabled }: ActivateButtonProps) {
  const [confirming, setConfirming] = React.useState(false);
  const update = useUpdateTenant(tenant.id);
  const isNew = isNewTenant(tenant);

  const activate = async () => {
    try {
      await update.mutateAsync({ status: TenantBackendStatus.ACTIVE });
      toast.success(`Đã kích hoạt ${tenant.name}`);
    } catch (err) {
      toast.error(apiErrorMessage(err, 'Kích hoạt sàn thất bại'));
    }
  };

  return (
    <>
      <ZButton
        size='sm'
        variant='primary'
        disabled={disabled || update.isPending}
        onClick={isNew ? activate : () => setConfirming(true)}
      >
        {update.isPending && <Icons.spinner className='size-4 animate-spin' />}
        {isNew ? 'Kích hoạt' : 'Kích hoạt…'}
      </ZButton>
      {confirming && <TenantStatusDialog tenant={tenant} onClose={() => setConfirming(false)} />}
    </>
  );
}
