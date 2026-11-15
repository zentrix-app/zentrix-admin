'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Icons } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { useAdminAuth } from '@/hooks/use-admin-auth';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

const NAV_ITEMS = [
  {
    title: 'Tổng Quan Hệ Thống',
    url: '/',
    icon: 'dashboard' as const
  },
  {
    title: 'Quản Lý Payout & Ví Nóng',
    url: '/payouts',
    icon: 'coin' as const
  },
  {
    title: 'Quản Trị Tenant & Sàn',
    url: '/tenants',
    icon: 'layoutGrid' as const
  },
  {
    title: 'Thanh Tra Cây Affiliate',
    url: '/tree',
    icon: 'history' as const
  }
];

export default function AdminShellLayout({ children }: { children: React.ReactNode }) {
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
    <div className='flex h-screen w-full bg-background overflow-hidden text-foreground'>
      {/* ================= ADMIN SIDEBAR ================= */}
      <aside className='w-64 border-r border-border/40 bg-card/40 backdrop-blur-md flex flex-col justify-between shrink-0 select-none'>
        <div className='flex flex-col h-full'>
          {/* Brand header */}
          <div className='h-16 flex items-center gap-3 px-5 border-b border-border/30'>
            <div className='size-9 rounded-xl bg-primary/15 border border-primary/30 flex items-center justify-center text-primary shadow-sm'>
              <Icons.shieldCheck className='size-5' />
            </div>
            <div className='flex flex-col'>
              <span className='font-black text-sm tracking-tight uppercase leading-none'>
                ZENTRIX ADMIN
              </span>
              <span className='text-[10px] text-muted-foreground font-mono font-bold tracking-wider mt-0.5'>
                LAN CONSOLE (:3001)
              </span>
            </div>
          </div>

          {/* Navigation Items */}
          <nav className='flex-1 p-3 space-y-1.5 overflow-y-auto custom-scrollbar'>
            {NAV_ITEMS.map((item) => {
              const IconComp = Icons[item.icon] || Icons.dashboard;
              const isActive = item.url === '/' ? pathname === '/' : pathname.startsWith(item.url);

              return (
                <Link
                  key={item.url}
                  href={item.url}
                  className={cn(
                    'flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all duration-150 group',
                    isActive
                      ? 'bg-primary text-primary-foreground shadow-md shadow-primary/20 font-black'
                      : 'text-muted-foreground hover:text-foreground hover:bg-muted/30'
                  )}
                >
                  <IconComp
                    className={cn(
                      'size-4.5 shrink-0 transition-transform group-hover:scale-110',
                      isActive
                        ? 'text-primary-foreground'
                        : 'text-muted-foreground group-hover:text-foreground'
                    )}
                  />
                  <span className='truncate'>{item.title}</span>
                </Link>
              );
            })}
          </nav>

          {/* User profile & status at bottom */}
          <div className='p-3 border-t border-border/30 bg-muted/10 space-y-2'>
            <div className='flex items-center justify-between px-2 py-1.5 rounded-lg bg-card/60 border border-border/40'>
              <div className='min-w-0 pr-2'>
                <div className='text-[11px] font-black truncate text-foreground'>
                  {admin?.email || 'admin@sim.local'}
                </div>
                <div className='text-[9px] font-mono font-bold text-primary uppercase tracking-wider'>
                  {admin?.role || 'SUPER_ADMIN'}
                </div>
              </div>
              <Button
                variant='ghost'
                size='icon'
                onClick={handleLogout}
                className='size-7 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 shrink-0'
                title='Đăng xuất Quản trị'
              >
                <Icons.logout className='size-3.5' />
              </Button>
            </div>
          </div>
        </div>
      </aside>

      {/* ================= MAIN CONTENT VIEWPORT ================= */}
      <div className='flex-1 flex flex-col h-full overflow-hidden'>
        {/* Top Header */}
        <header className='h-16 border-b border-border/40 bg-card/20 backdrop-blur-sm flex items-center justify-between px-6 shrink-0'>
          <div className='flex items-center gap-3'>
            <div className='flex items-center gap-2 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-bold'>
              <span className='size-2 rounded-full bg-emerald-400 animate-pulse' />
              <span>Go Backend Active (:8080)</span>
            </div>
            <div className='hidden md:flex items-center gap-1.5 text-xs text-muted-foreground'>
              <span>•</span>
              <span>Network: Internal LAN / BEP-20</span>
            </div>
          </div>

          <div className='flex items-center gap-3'>
            <div className='px-2.5 py-1 rounded-lg bg-primary/10 border border-primary/20 text-primary text-xs font-mono font-black'>
              ROLE: {admin?.role || 'SUPER_ADMIN'}
            </div>
            <Button
              variant='outline'
              size='sm'
              onClick={handleLogout}
              className='h-8 text-xs font-bold gap-1.5 rounded-lg border-border/60 hover:bg-destructive/10 hover:text-destructive hover:border-destructive/30'
            >
              <Icons.logout className='size-3.5' />
              <span className='hidden sm:inline'>Đăng Xuất</span>
            </Button>
          </div>
        </header>

        {/* Dynamic Page Content */}
        <main className='flex-1 overflow-y-auto p-6 custom-scrollbar'>{children}</main>
      </div>
    </div>
  );
}
