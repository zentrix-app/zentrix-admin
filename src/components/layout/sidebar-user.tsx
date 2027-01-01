'use client';

import * as React from 'react';
import { Icons } from '@/components/icons';
import { ZAvatar } from '@/components/zentrix/primitives';
import { ChangePasswordDialog } from '@/features/team/components/change-password-dialog';
import { ROLE_LABEL } from '@/features/team/constants';
import { useCurrentAdmin } from '@/features/team/hooks/use-current-admin';
import { useAdminAuth } from '@/hooks/use-admin-auth';
import { cn } from '@/lib/utils';
import { ThemeToggle } from './theme-toggle';

// Two icon buttons share the row with the account name
const ACTION_CLASS =
  'text-z-muted inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-lg pointer-coarse:size-11';

function initialsOf(email?: string): string {
  return (email ?? 'AD').slice(0, 2).toUpperCase();
}

export function SidebarUser() {
  const { admin: session, logout } = useAdminAuth();
  const { admin } = useCurrentAdmin();
  const [passwordOpen, setPasswordOpen] = React.useState(false);
  const email = admin?.email || session?.email;

  return (
    <div className='border-z-line-soft -mt-1.5 flex items-center gap-2.5 border-t px-1.5 pt-3'>
      <ZAvatar initials={initialsOf(email)} tone={1} size='sm' />
      <div className='min-w-0 flex-1 leading-tight'>
        <div className='truncate text-[13px] font-semibold'>{admin?.name || email || '—'}</div>
        <div className='text-z-muted truncate text-[11px]'>
          {admin ? ROLE_LABEL[admin.role] : ''}
        </div>
      </div>
      {/* Phones have no room for it in the header */}
      <ThemeToggle className='border-0 bg-transparent min-[760px]:hidden' />
      {admin && !admin.emailLogin && (
        <button
          type='button'
          onClick={() => setPasswordOpen(true)}
          aria-label='Đổi mật khẩu'
          title='Đổi mật khẩu'
          className={cn(ACTION_CLASS, 'hover:bg-z-hover hover:text-z-fg')}
        >
          <Icons.lock className='size-4' />
        </button>
      )}
      <button
        type='button'
        onClick={() => logout()}
        aria-label='Đăng xuất'
        title='Đăng xuất'
        className={cn(ACTION_CLASS, 'hover:bg-z-down-soft hover:text-z-down')}
      >
        <Icons.logout className='size-4' />
      </button>
      <ChangePasswordDialog open={passwordOpen} onOpenChange={setPasswordOpen} />
    </div>
  );
}
