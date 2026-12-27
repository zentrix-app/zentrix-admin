'use client';

import { Icons } from '@/components/icons';
import { cn } from '@/lib/utils';
import { SidebarLive } from './sidebar-live';
import { SidebarNav } from './sidebar-nav';
import { SidebarSearch } from './sidebar-search';
import { SidebarUser } from './sidebar-user';
import { TenantScopeSwitcher } from './tenant-scope-switcher';

export const APP_ENV = process.env.NEXT_PUBLIC_APP_ENV ?? process.env.NODE_ENV ?? 'development';

export function AdminBrand({ className }: { className?: string }) {
  return (
    <div className={cn('flex items-center gap-2.5 px-1.5 py-0.5', className)}>
      <span className='bg-z-primary text-z-on-primary inline-flex size-[30px] shrink-0 items-center justify-center rounded-[9px]'>
        <Icons.zLogo size={18} />
      </span>
      <span className='font-bold'>Zentrix</span>
      <span
        className='bg-z-neutral-soft text-z-text2 ml-auto inline-flex h-5 items-center rounded-full px-2 text-[10.5px] font-semibold'
        title={APP_ENV}
      >
        Admin
      </span>
    </div>
  );
}

interface SidebarContentProps {
  onNavigate?: () => void;
  brandClassName?: string;
}

// Sidebar body, shared by the desktop aside and the phone sheet; only the nav scrolls
export function SidebarContent({ onNavigate, brandClassName }: SidebarContentProps) {
  return (
    <>
      <AdminBrand className={brandClassName} />
      <TenantScopeSwitcher />
      <SidebarSearch />
      <div className='-mx-3 flex min-h-24 flex-1 flex-col gap-[18px] overflow-y-auto px-3'>
        <SidebarNav onNavigate={onNavigate} />
      </div>
      <SidebarLive />
      <SidebarUser />
    </>
  );
}

export function AppSidebar() {
  return (
    <aside
      aria-label='Điều hướng'
      className='bg-z-side border-z-line-soft sticky top-0 flex h-dvh w-[248px] shrink-0 flex-col gap-[18px] overflow-y-auto border-r px-3 py-4 select-none max-[900px]:hidden'
    >
      <SidebarContent />
    </aside>
  );
}

export default AppSidebar;
