'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Icons } from '@/components/icons';
import { Logo } from '@/components/layout/logo';
import { ZAvatar } from '@/components/zentrix/primitives';
import { ADMIN_NAV_GROUPS } from '@/config/admin-nav-config';
import { useAdminAuth } from '@/hooks/use-admin-auth';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

const navLinkClass =
  'flex h-10 items-center gap-3 rounded-xl px-3 font-medium text-z-text2 hover:bg-z-hover hover:text-z-fg transition-colors';
const navActiveClass =
  'bg-z-primary-soft font-semibold text-z-primary-text hover:bg-z-primary-soft hover:text-z-primary-text';

function isActivePath(pathname: string, url: string): boolean {
  if (url === '/') {
    return pathname === '/';
  }
  return pathname === url || pathname.startsWith(`${url}/`);
}

export function AppSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { admin } = useAdminAuth();

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      toast.success('Đã đăng xuất khỏi tài khoản Quản trị!');
      router.push('/login');
      router.refresh();
    } catch {
      toast.error('Lỗi khi đăng xuất');
    }
  };

  return (
    <aside className='border-z-line-soft bg-z-side flex w-[260px] flex-col justify-between border-r select-none shrink-0 max-[1180px]:w-full max-[1180px]:border-r-0 max-[1180px]:border-b'>
      <div className='flex flex-col'>
        {/* Brand Header */}
        <div className='border-z-line-soft flex h-[68px] items-center justify-between border-b px-5'>
          <Logo />
          <span className='border-z-line2 text-z-muted rounded-md border px-2 py-0.5 text-[10px] font-mono font-bold'>
            LAN :3001
          </span>
        </div>

        {/* Navigation Groups */}
        <nav className='flex flex-col gap-6 p-4'>
          {ADMIN_NAV_GROUPS.map((group) => (
            <div key={group.label} className='flex flex-col gap-1.5'>
              <span className='text-z-muted px-3 text-[10px] font-bold uppercase tracking-wider'>
                {group.label}
              </span>
              <div className='flex flex-col gap-1'>
                {group.items.map((item) => {
                  const active = isActivePath(pathname, item.url);
                  const IconComponent =
                    item.icon && Icons[item.icon] ? Icons[item.icon] : Icons.zOverview;

                  return (
                    <Link
                      key={item.url}
                      href={item.url}
                      className={cn(navLinkClass, active && navActiveClass)}
                    >
                      <IconComponent
                        className={cn(
                          'size-4 shrink-0 transition-transform group-hover:scale-105',
                          active ? 'text-z-primary-text' : 'text-z-muted'
                        )}
                      />
                      <span className='truncate text-xs'>{item.title}</span>
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>
      </div>

      {/* Super Admin User Footer */}
      <div className='border-z-line-soft border-t p-3.5'>
        <div className='border-z-line bg-z-surface flex items-center justify-between rounded-xl border p-2.5'>
          <div className='flex items-center gap-2.5 min-w-0 pr-2'>
            <ZAvatar initials='SA' tone={1} size='sm' />
            <div className='flex flex-col min-w-0'>
              <span className='text-z-fg truncate text-xs font-bold leading-tight'>
                {admin?.email || '—'}
              </span>
              <span className='text-z-primary text-[9px] font-mono font-black uppercase tracking-wider'>
                {admin?.role || 'SUPER_ADMIN'}
              </span>
            </div>
          </div>

          <button
            type='button'
            onClick={handleLogout}
            title='Đăng xuất tài khoản'
            aria-label='Đăng xuất'
            className='text-z-muted hover:text-z-down hover:bg-z-down-soft flex size-8 cursor-pointer items-center justify-center rounded-lg transition-colors'
          >
            <Icons.logout className='size-4' />
          </button>
        </div>
      </div>
    </aside>
  );
}

export default AppSidebar;
