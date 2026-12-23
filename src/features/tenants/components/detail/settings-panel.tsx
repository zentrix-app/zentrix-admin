'use client';

import { useCurrentAdmin } from '@/features/team/hooks/use-current-admin';
import type { TenantDto } from '../../api/types';
import { NameForm } from './name-form';
import { SettingsCard } from './settings-card';
import { StatusCard } from './status-card';

export function SettingsPanel({ tenant }: { tenant: TenantDto }) {
  const { isSuperAdmin } = useCurrentAdmin();
  return (
    <>
      {isSuperAdmin && (
        <>
          <StatusCard tenant={tenant} />
          <NameForm tenant={tenant} />
        </>
      )}
      <SettingsCard tenant={tenant} />
    </>
  );
}
