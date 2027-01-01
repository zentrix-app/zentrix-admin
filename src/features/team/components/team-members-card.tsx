'use client';

import * as React from 'react';
import { toast } from 'sonner';
import { ZCard, ZTable, ZTh } from '@/components/zentrix/primitives';
import { ZConfirm } from '@/components/zentrix/z-confirm';
import { apiErrorMessage } from '@/lib/api-error';
import { useResetCredentials, useUpdateAdmin } from '../api/queries';
import { AdminStatus, type AdminCredentials, type TeamMemberDto } from '../api/types';
import { useCurrentAdmin } from '../hooks/use-current-admin';
import { ChangePasswordDialog } from './change-password-dialog';
import { MemberAction, TeamMemberRow } from './team-member-row';
import { SectionHeading } from './section-heading';

const COLUMNS = ['Tài khoản', 'Vai trò', 'Phạm vi sàn', 'Bảo mật', 'Đăng nhập gần nhất'] as const;

type ConfirmedAction = Exclude<MemberAction, MemberAction.EDIT | MemberAction.CHANGE_PASSWORD>;

const CONFIRM_TEXT: Record<
  ConfirmedAction,
  { title: (email: string) => string; description: string; label: string }
> = {
  [MemberAction.RESET]: {
    title: (email) => `Cấp lại thông tin đăng nhập cho ${email}?`,
    description:
      'Mật khẩu và mã xác thực 2 lớp hiện tại sẽ hết hiệu lực, mọi phiên đang mở bị đăng xuất. Bạn sẽ thấy thông tin mới đúng một lần.',
    label: 'Cấp lại'
  },
  [MemberAction.DISABLE]: {
    title: (email) => `Khoá tài khoản ${email}?`,
    description: 'Người này mất quyền truy cập ngay lập tức. Bạn có thể mở khoá lại sau.',
    label: 'Khoá tài khoản'
  },
  [MemberAction.ENABLE]: {
    title: (email) => `Mở khoá tài khoản ${email}?`,
    description: 'Người này đăng nhập lại được với vai trò và phạm vi sàn như trước.',
    label: 'Mở khoá'
  }
};

interface TeamMembersCardProps {
  members: TeamMemberDto[];
  onEdit: (member: TeamMemberDto) => void;
  onCredentials: (credentials: AdminCredentials) => void;
}

export function TeamMembersCard({ members, onEdit, onCredentials }: TeamMembersCardProps) {
  const { admin } = useCurrentAdmin();
  const emailLogin = !!admin?.emailLogin;
  const update = useUpdateAdmin();
  const resetCredentials = useResetCredentials();
  const [resetting, setResetting] = React.useState(false);
  const [passwordOpen, setPasswordOpen] = React.useState(false);
  const [ask, setAsk] = React.useState<{ action: ConfirmedAction; member: TeamMemberDto }>();

  const run = async () => {
    if (!ask) return;
    const { action, member } = ask;
    try {
      if (action === MemberAction.RESET) {
        setResetting(true);
        onCredentials(await resetCredentials(member.id));
      } else {
        const status = action === MemberAction.ENABLE ? AdminStatus.ACTIVE : AdminStatus.DISABLED;
        await update.mutateAsync({ id: member.id, body: { status } });
        toast.success(
          status === AdminStatus.ACTIVE ? `Đã mở khoá ${member.email}` : `Đã khoá ${member.email}`
        );
      }
      setAsk(undefined);
    } catch (err) {
      toast.error(apiErrorMessage(err, 'Chưa thực hiện được'));
    } finally {
      setResetting(false);
    }
  };

  const handleAction = (action: MemberAction, member: TeamMemberDto) => {
    if (action === MemberAction.EDIT) return onEdit(member);
    if (action === MemberAction.CHANGE_PASSWORD) return setPasswordOpen(true);
    setAsk({ action, member });
  };
  const text = ask && CONFIRM_TEXT[ask.action];

  return (
    <ZCard aria-label='Tài khoản quản trị'>
      <SectionHeading
        title='Tài khoản quản trị'
        subtitle={
          emailLogin
            ? 'Đăng nhập bằng mã gửi về email. Danh sách email được đặt trên máy chủ.'
            : 'Mọi tài khoản đều phải nhập mã xác thực 2 lớp khi đăng nhập'
        }
      />
      <ZTable wrapperClassName='mt-3 pb-2'>
        <thead>
          <tr>
            {COLUMNS.map((col) => (
              <ZTh key={col}>{col}</ZTh>
            ))}
            <ZTh align='right'>
              <span className='sr-only'>Thao tác</span>
            </ZTh>
          </tr>
        </thead>
        <tbody>
          {members.map((m) => (
            <TeamMemberRow
              key={m.id}
              member={m}
              isSelf={m.id === admin?.id}
              emailLogin={emailLogin}
              onAction={(action) => handleAction(action, m)}
            />
          ))}
        </tbody>
      </ZTable>
      {text && (
        <ZConfirm
          open
          onOpenChange={(open) => !open && setAsk(undefined)}
          title={text.title(ask.member.email)}
          description={text.description}
          confirmLabel={text.label}
          pending={update.isPending || resetting}
          onConfirm={() => void run()}
        />
      )}
      <ChangePasswordDialog open={passwordOpen} onOpenChange={setPasswordOpen} />
    </ZCard>
  );
}
