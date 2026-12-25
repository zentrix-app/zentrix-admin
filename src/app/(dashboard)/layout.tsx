import * as React from 'react';
import KBar from '@/components/kbar';
import { AppSidebar } from '@/components/layout/app-sidebar';
import Header from '@/components/layout/header';
import { HeaderSlotProvider } from '@/components/layout/header-slot';
import { RouteGate } from '@/features/team/components/route-gate';
import { TenantScopeProvider } from '@/features/tenants/tenant-scope';

// Canvas shell: white sidebar with a light grey workspace; the window scrolls
export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <KBar>
      <TenantScopeProvider>
        <HeaderSlotProvider>
          <div className='bg-z-bg text-z-fg flex min-h-dvh shrink-0 text-sm leading-normal'>
            <AppSidebar />
            <div className='relative flex min-w-0 flex-1 flex-col'>
              <Header />
              <div className='flex flex-1 flex-col'>
                <RouteGate>{children}</RouteGate>
              </div>
            </div>
          </div>
        </HeaderSlotProvider>
      </TenantScopeProvider>
    </KBar>
  );
}
