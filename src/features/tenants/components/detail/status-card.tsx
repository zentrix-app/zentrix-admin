'use client';

import * as React from 'react';
import { LoadError } from '@/components/zentrix/load-error';
import { ZButton, ZCard, ZCardBody, ZCardHeader } from '@/components/zentrix/primitives';
import { hasFailed } from '@/lib/query-group';
import { useTenantConnection } from '../../api/admin-queries';
import { isSsoComplete } from '../../api/connection';
import type { TenantDto } from '../../api/types';
import { TenantStatusPill } from '../shared/tenant-status';
import { TenantStatusDialog } from './tenant-status-dialog';

const ACTIVE_NOTE = 'Thành viên của sàn đăng nhập được qua SSO.';
const PAUSED_NOTE =
  'Không ai của sàn này đăng nhập được, webhook và sao kê cũng dừng. Kích hoạt khi SSO đã đủ.';
const SSO_MISSING_NOTE = 'Chưa kích hoạt được: cần đủ Issuer URL và Client ID ở mục Kết nối.';

export function StatusCard({ tenant }: { tenant: TenantDto }) {
  const [open, setOpen] = React.useState(false);
  const query = useTenantConnection(tenant.id, !tenant.isActive);
  const { data: connection } = query;
  const blocked = !tenant.isActive && !isSsoComplete(connection);
  const pausedNote = connection && blocked ? SSO_MISSING_NOTE : PAUSED_NOTE;
  return (
    <ZCard aria-label='Trạng thái sàn'>
      <ZCardHeader title='Trạng thái sàn' action={<TenantStatusPill status={tenant.status} />} />
      <ZCardBody className='flex-row flex-wrap items-center justify-between gap-3'>
        <span className='text-z-muted text-[12px]'>
          {tenant.isActive ? ACTIVE_NOTE : pausedNote}
        </span>
        <ZButton
          variant={tenant.isActive ? 'default' : 'primary'}
          disabled={blocked}
          onClick={() => setOpen(true)}
        >
          {tenant.isActive ? 'Tạm ngưng sàn…' : 'Kích hoạt sàn…'}
        </ZButton>
      </ZCardBody>
      {hasFailed(query) && (
        <ZCardBody className='pt-0'>
          <LoadError
            title='Không đọc được cấu hình SSO nên chưa kích hoạt được sàn'
            query={query}
          />
        </ZCardBody>
      )}
      {open && <TenantStatusDialog tenant={tenant} onClose={() => setOpen(false)} />}
    </ZCard>
  );
}
