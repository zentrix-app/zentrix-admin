'use client';

import * as React from 'react';
import PageContainer from '@/components/layout/page-container';
import { Icons } from '@/components/icons';
import { ZButton, ZGrid, zSpan } from '@/components/zentrix/primitives';
import { useAuditLog, useRolePermissions, useTeamMembers } from '../api/queries';
import { AUDIT_ANCHOR } from '../constants';
import { useHashScroll } from '../hooks/use-hash-scroll';
import { AuditLogCard } from './audit-log-card';
import { InviteMemberDialog } from './invite-member-dialog';
import { RoleMatrixCard } from './role-matrix-card';
import { TeamMembersCard } from './team-members-card';

// Members, role matrix and audit log on one page (canvas "Nhóm & quyền")
export function TeamView() {
  const [inviteOpen, setInviteOpen] = React.useState(false);
  const members = useTeamMembers();
  const roles = useRolePermissions();
  const audit = useAuditLog();
  const isLoading = members.isLoading || roles.isLoading || audit.isLoading;
  useHashScroll(AUDIT_ANCHOR, !isLoading);

  return (
    <PageContainer
      isLoading={isLoading}
      pageEyebrow={`Zentrix · ${members.data?.length ?? 0} thành viên`}
      pageTitle='Nhóm & quyền'
      pageHeaderAction={
        <ZButton variant='primary' onClick={() => setInviteOpen(true)}>
          <Icons.zUserPlus aria-hidden='true' /> Mời thành viên
        </ZButton>
      }
    >
      <ZGrid className='max-[760px]:gap-3.5'>
        <div className={zSpan(12)}>
          <TeamMembersCard members={members.data ?? []} />
        </div>
        {roles.data && (
          <div className={zSpan(12)}>
            <RoleMatrixCard matrix={roles.data} />
          </div>
        )}
        {audit.data && (
          <div className={zSpan(12)}>
            <AuditLogCard log={audit.data} members={members.data ?? []} />
          </div>
        )}
      </ZGrid>
      <InviteMemberDialog open={inviteOpen} onOpenChange={setInviteOpen} />
    </PageContainer>
  );
}
