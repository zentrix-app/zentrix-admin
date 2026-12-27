'use client';

import { useCurrentAdmin } from '@/features/team/hooks/use-current-admin';
import type { TenantDto } from '../../api/types';
import { SettingsCard } from './settings-card';
import { StatusCard } from './status-card';
import { TenantFieldForm } from './tenant-field-form';

export function SettingsPanel({ tenant }: { tenant: TenantDto }) {
  const { isSuperAdmin } = useCurrentAdmin();
  return (
    <>
      {isSuperAdmin && (
        <>
          <StatusCard tenant={tenant} />
          <TenantFieldForm tenant={tenant} field='name' />
          <TenantFieldForm tenant={tenant} field='billingEmail' />
        </>
      )}
      <SettingsCard tenant={tenant} showBillingEmail={!isSuperAdmin} />
    </>
  );
}
