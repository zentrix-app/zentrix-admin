'use client';

import * as React from 'react';
import { Icons } from '@/components/icons';
import PageContainer from '@/components/layout/page-container';
import { ZButton, ZCard, ZCardBody } from '@/components/zentrix/primitives';
import { PanelError } from '@/features/tenants/components/detail/panel-error';
import { useTenants } from '@/features/tenants/api/queries';
import { TenantsLoadNote } from '@/features/tenants/components/shared/tenants-load-note';
import { apiErrorMessage } from '@/lib/api-error';
import { useTeamMembers } from '../api/queries';
import type { AdminCredentials, TeamMemberDto } from '../api/types';
import { useCurrentAdmin } from '../hooks/use-current-admin';
import { AdminFormDialog } from './admin-form-dialog';
import { CredentialsDialog } from './credentials-dialog';
import { RoleCard } from './role-card';
import { TeamMembersCard } from './team-members-card';

interface EditorState {
  open: boolean;
  member: TeamMemberDto | null;
  // Remounts the form so each open starts from fresh values
  nonce: number;
}

// Admin accounts and what each role can do; the route guard keeps other roles out
export function TeamView() {
  const { admin } = useCurrentAdmin();
  const members = useTeamMembers();
  const tenantsQuery = useTenants();
  const [editor, setEditor] = React.useState<EditorState>({ open: false, member: null, nonce: 0 });
  const [credentials, setCredentials] = React.useState<AdminCredentials | null>(null);
  const openEditor = (member: TeamMemberDto | null) =>
    setEditor((prev) => ({ open: true, member, nonce: prev.nonce + 1 }));

  return (
    <PageContainer
      isLoading={members.isLoading}
      pageEyebrow={members.data ? `Hệ thống · ${members.data.length} tài khoản` : 'Hệ thống'}
      pageTitle='Nhóm & quyền'
      pageHeaderAction={
        // With email sign-in the server's list decides who has an account
        admin &&
        !admin.emailLogin && (
          <ZButton variant='primary' onClick={() => openEditor(null)}>
            <Icons.zUserPlus aria-hidden='true' /> Thêm tài khoản
          </ZButton>
        )
      }
    >
      <TenantsLoadNote query={tenantsQuery} />
      <div className='flex flex-col gap-5 max-[760px]:gap-3.5'>
        {members.isError ? (
          <ZCard>
            <ZCardBody>
              <PanelError
                title='Không tải được danh sách tài khoản'
                detail={apiErrorMessage(members.error, 'Có lỗi khi tải dữ liệu')}
                onRetry={() => void members.refetch()}
                retrying={members.isFetching}
              />
            </ZCardBody>
          </ZCard>
        ) : (
          <TeamMembersCard
            members={members.data ?? []}
            onEdit={openEditor}
            onCredentials={setCredentials}
          />
        )}
        <RoleCard />
      </div>
      <AdminFormDialog
        key={editor.nonce}
        open={editor.open}
        member={editor.member}
        onOpenChange={(open) => setEditor((prev) => ({ ...prev, open }))}
        onCreated={setCredentials}
      />
      <CredentialsDialog credentials={credentials} onClose={() => setCredentials(null)} />
    </PageContainer>
  );
}
