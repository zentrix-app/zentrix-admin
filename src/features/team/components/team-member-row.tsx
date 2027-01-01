import { Icons } from '@/components/icons';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu';
import { ZAvatar, ZHealth, ZPill, ZTd, zTextCol } from '@/components/zentrix/primitives';
import { HealthLevel } from '@/features/tenants/api/types';
import { timeAgo } from '@/lib/relative-time';
import { AdminRole, AdminStatus, type TeamMemberDto } from '../api/types';
import {
  ADMIN_STATUS_META,
  ALL_TENANTS_LABEL,
  NO_TENANTS_LABEL,
  ROLE_LABEL,
  ROLE_TONE
} from '../constants';
import { useTenantNames } from '../hooks/use-tenant-names';

export enum MemberAction {
  EDIT = 'EDIT',
  CHANGE_PASSWORD = 'CHANGE_PASSWORD',
  RESET = 'RESET',
  DISABLE = 'DISABLE',
  ENABLE = 'ENABLE'
}

interface TeamMemberRowProps {
  member: TeamMemberDto;
  isSelf: boolean;
  emailLogin: boolean;
  onAction: (action: MemberAction) => void;
}

function MemberMenu({ member, isSelf, emailLogin, onAction }: TeamMemberRowProps) {
  const active = member.status === AdminStatus.ACTIVE;
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type='button'
          aria-label={`Thao tác với ${member.email}`}
          className='text-z-muted hover:bg-z-hover hover:text-z-fg inline-flex size-8 pointer-coarse:size-11 cursor-pointer items-center justify-center rounded-[10px]'
        >
          <Icons.moreHorizontal className='size-4' />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align='end' className='min-w-56'>
        <DropdownMenuItem onSelect={() => onAction(MemberAction.EDIT)}>
          <Icons.edit className='size-4' /> {isSelf ? 'Sửa tên hiển thị' : 'Sửa vai trò và phạm vi'}
        </DropdownMenuItem>
        {/* The backend refuses resetting or locking yourself */}
        {isSelf ? (
          !emailLogin && (
            <DropdownMenuItem onSelect={() => onAction(MemberAction.CHANGE_PASSWORD)}>
              <Icons.lock className='size-4' /> Đổi mật khẩu
            </DropdownMenuItem>
          )
        ) : (
          <>
            {!emailLogin && (
              <DropdownMenuItem onSelect={() => onAction(MemberAction.RESET)}>
                <Icons.refresh className='size-4' /> Cấp lại thông tin đăng nhập
              </DropdownMenuItem>
            )}
            <DropdownMenuItem
              onSelect={() => onAction(active ? MemberAction.DISABLE : MemberAction.ENABLE)}
            >
              {active ? <Icons.lock className='size-4' /> : <Icons.userCheck className='size-4' />}
              {active ? 'Khoá tài khoản' : 'Mở khoá tài khoản'}
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function scopeLabel(member: TeamMemberDto, names: Map<string, string>): string {
  if (member.role === AdminRole.SUPER_ADMIN || member.allTenants) return ALL_TENANTS_LABEL;
  return member.tenantIds.map((id) => names.get(id) ?? id).join(', ') || NO_TENANTS_LABEL;
}

export function TeamMemberRow(props: TeamMemberRowProps) {
  const { member, isSelf, emailLogin } = props;
  const tenantNames = useTenantNames();
  const status = ADMIN_STATUS_META[member.status];
  return (
    <tr>
      <ZTd className={zTextCol}>
        <span className='flex items-center gap-3'>
          <ZAvatar initials={member.initials} tone={member.avatarTone} size='sm' />
          <span className='min-w-0'>
            <span className='block font-semibold'>
              {member.name || member.email}
              {isSelf && <span className='text-z-muted ml-1.5 text-[11px] font-normal'>bạn</span>}
            </span>
            {member.name && (
              <span className='text-z-muted text-[11px] break-all'>{member.email}</span>
            )}
          </span>
        </span>
      </ZTd>
      <ZTd>
        <span className='flex flex-wrap items-center gap-1.5'>
          <ZPill tone={ROLE_TONE[member.role]}>{ROLE_LABEL[member.role]}</ZPill>
          {member.status !== AdminStatus.ACTIVE && (
            <ZPill tone={status.tone} dot>
              {status.label}
            </ZPill>
          )}
        </span>
      </ZTd>
      <ZTd className='text-z-text2 max-w-[260px] text-[12px] whitespace-normal'>
        {scopeLabel(member, tenantNames)}
      </ZTd>
      <ZTd>
        {emailLogin ? (
          <ZHealth level={HealthLevel.OK}>Mã gửi qua email</ZHealth>
        ) : (
          <ZHealth level={member.twoFactorEnabled ? HealthLevel.OK : HealthLevel.WARN}>
            {member.twoFactorEnabled ? 'Đã có mã 2 lớp' : 'Chưa có mã 2 lớp'}
          </ZHealth>
        )}
      </ZTd>
      <ZTd className='text-z-muted text-[11px]'>
        {member.lastLoginAt ? (
          <time dateTime={member.lastLoginAt}>{timeAgo(member.lastLoginAt)}</time>
        ) : (
          'Chưa đăng nhập lần nào'
        )}
      </ZTd>
      <ZTd align='right'>
        <MemberMenu {...props} />
      </ZTd>
    </tr>
  );
}
