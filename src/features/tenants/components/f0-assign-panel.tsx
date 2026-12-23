'use client';

import { Icons } from '@/components/icons';
import { ZCard, ZCardBody, ZCardHeader } from '@/components/zentrix/primitives';
import { useCurrentAdmin } from '@/features/team/hooks/use-current-admin';
import { F0_SUPER_ADMIN_ONLY, F0_SUPER_ADMIN_WHY } from '../constants';
import { PanelError } from './detail/panel-error';
import { SetF0Form } from './set-f0-form';

// The F0 collects every unowned rebate, so only super admins may assign it; the backend enforces it
export function F0AssignPanel({ tenantId }: { tenantId: string }) {
  const { admin, isSuperAdmin, isLoading, isError, refetch } = useCurrentAdmin();
  if (isSuperAdmin) return <SetF0Form tenantId={tenantId} />;
  if (!admin && !isError) return null;
  return (
    <ZCard>
      <ZCardHeader title='Gán tổng đại lý F0' className='pb-2' />
      <ZCardBody className='pt-2'>
        {admin ? (
          <p className='text-z-muted m-0 flex gap-2 text-[13px]'>
            <Icons.lock className='mt-0.5 size-4 shrink-0' aria-hidden='true' />
            <span>
              {F0_SUPER_ADMIN_ONLY}. {F0_SUPER_ADMIN_WHY}
            </span>
          </p>
        ) : (
          <PanelError
            title='Không kiểm tra được quyền của bạn'
            detail='Hãy thử lại sau ít phút.'
            onRetry={() => refetch()}
            retrying={isLoading}
          />
        )}
      </ZCardBody>
    </ZCard>
  );
}
