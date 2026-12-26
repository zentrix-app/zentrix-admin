'use client';

import * as React from 'react';
import { Icons } from '@/components/icons';
import { ZButton } from '@/components/zentrix/primitives';
import { Capability } from '@/features/team/capabilities';
import { useCurrentAdmin } from '@/features/team/hooks/use-current-admin';
import { MemberLevel, MemberStatus, type MemberDto } from '../api/types';
import { MemberStatusDialog } from './member-status-dialog';

// Suspend or activate; an F0 can only be replaced
export function MemberStatusAction({ member }: { member: MemberDto }) {
  const { can } = useCurrentAdmin();
  const [open, setOpen] = React.useState(false);
  if (member.level === MemberLevel.F0 || !can(Capability.MANAGE_MEMBER, member.tenantId)) {
    return null;
  }
  const suspended = member.status === MemberStatus.SUSPENDED;
  return (
    <>
      <ZButton size='sm' className='self-start' onClick={() => setOpen(true)}>
        {suspended ? <Icons.userCheck /> : <Icons.userX />}
        {suspended ? 'Kích hoạt lại…' : 'Tạm ngưng thành viên…'}
      </ZButton>
      {open && <MemberStatusDialog member={member} onClose={() => setOpen(false)} />}
    </>
  );
}
