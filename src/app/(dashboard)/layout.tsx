import * as React from 'react';
import KBar from '@/components/kbar';
import { AppSidebar } from '@/components/layout/app-sidebar';
import Header from '@/components/layout/header';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <KBar>
      <div className='bg-z-bg text-z-fg flex min-h-screen flex-wrap text-sm leading-normal select-none'>
        <AppSidebar />
        <div className='flex min-w-0 flex-[999_1_560px] flex-col'>
          <Header />
          <div className='flex-1'>{children}</div>
        </div>
      </div>
    </KBar>
  );
}
