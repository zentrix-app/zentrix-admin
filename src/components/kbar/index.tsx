'use client';

import * as React from 'react';
import { KBarAnimator, KBarPortal, KBarPositioner, KBarProvider, KBarSearch } from 'kbar';
import { useRouter } from 'next/navigation';
import RenderResults from './render-result';

export interface KBarProps {
  children: React.ReactNode;
}

export default function KBar({ children }: KBarProps) {
  const router = useRouter();

  const actions = React.useMemo(() => {
    const navigateTo = (url: string) => {
      router.push(url);
    };

    return [
      {
        id: 'overviewAction',
        name: 'Tổng Quan Hệ Thống',
        shortcut: ['g', 'o'],
        keywords: 'dashboard tong quan he thong metrics',
        section: 'Điều Hành',
        subtitle: 'Chuyển đến màn hình giám sát thanh khoản ví nóng EVM',
        perform: () => navigateTo('/')
      },
      {
        id: 'payoutsAction',
        name: 'Quản Lý Payout & Ví Nóng',
        shortcut: ['g', 'p'],
        keywords: 'payout rut tien giai ngan onchain usdt',
        section: 'Điều Hành',
        subtitle: 'Duyệt lệnh rút tiền, giám sát ví nóng và phát sóng giao dịch',
        perform: () => navigateTo('/payouts')
      },
      {
        id: 'tenantsAction',
        name: 'Quản Trị Tenant & Sàn',
        shortcut: ['g', 't'],
        keywords: 'tenants san giao dich f0 master affiliate',
        section: 'Điều Hành',
        subtitle: 'Cấu hình F0 Master, thiết lập tỷ lệ chia sẻ hoa hồng',
        perform: () => navigateTo('/tenants')
      },
      {
        id: 'treeAction',
        name: 'Thanh Tra Cây Affiliate',
        shortcut: ['g', 'a'],
        keywords: 'tree cay affiliate pha he dai ly gioi thieu',
        section: 'Điều Hành',
        subtitle: 'Truy vấn phân cấp cây bảo trợ và tỷ lệ hoa hồng đại lý',
        perform: () => navigateTo('/tree')
      }
    ];
  }, [router]);

  return (
    <KBarProvider actions={actions}>
      <KBarComponent>{children}</KBarComponent>
    </KBarProvider>
  );
}

function KBarComponent({ children }: { children: React.ReactNode }) {
  return (
    <>
      <KBarPortal>
        <KBarPositioner className='bg-background/80 fixed inset-0 z-50 p-0! backdrop-blur-sm'>
          <KBarAnimator className='bg-card text-card-foreground border-border relative mt-40! w-full max-w-[600px] -translate-y-12! overflow-hidden rounded-2xl border shadow-2xl'>
            <div className='bg-card border-border sticky top-0 z-10 border-b'>
              <KBarSearch
                defaultPlaceholder='Nhập lệnh hoặc phím tắt tìm kiếm (Ctrl+K)...'
                className='bg-card text-foreground placeholder:text-muted-foreground w-full border-none px-6 py-4 text-sm font-medium outline-none'
              />
            </div>
            <div className='max-h-[360px] overflow-y-auto'>
              <RenderResults />
            </div>
          </KBarAnimator>
        </KBarPositioner>
      </KBarPortal>
      {children}
    </>
  );
}
