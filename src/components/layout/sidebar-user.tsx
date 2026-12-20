'use client';

import { Icons } from '@/components/icons';
import { ZAvatar } from '@/components/zentrix/primitives';
import { useAdminAuth } from '@/hooks/use-admin-auth';

const ROLE_LABEL: Record<string, string> = {
  SUPER_ADMIN: 'Chủ sở hữu',
  ADMIN: 'Quản trị',
  OPERATOR: 'Vận hành'
};

function initialsOf(email?: string): string {
  return (email ?? 'AD').slice(0, 2).toUpperCase();
}

export function SidebarUser() {
  const { admin, logout } = useAdminAuth();

  return (
    <div className='border-z-line-soft -mt-1.5 flex items-center gap-2.5 border-t px-1.5 pt-3'>
      <ZAvatar initials={initialsOf(admin?.email)} tone={1} size='sm' />
      <div className='min-w-0 flex-1 leading-tight'>
        <div className='truncate text-[13px] font-semibold'>{admin?.email ?? '—'}</div>
        <div className='text-z-muted text-[11px]'>
          {ROLE_LABEL[admin?.role ?? ''] ?? admin?.role ?? ''}
        </div>
      </div>
      <button
        type='button'
        onClick={() => logout()}
        aria-label='Đăng xuất'
        title='Đăng xuất'
        className='text-z-muted hover:bg-z-down-soft hover:text-z-down inline-flex size-8 cursor-pointer items-center justify-center rounded-lg'
      >
        <Icons.logout className='size-4' />
      </button>
    </div>
  );
}
