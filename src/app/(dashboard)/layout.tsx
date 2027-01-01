import * as React from 'react';
import KBar from '@/components/kbar';
import { AppSidebar } from '@/components/layout/app-sidebar';
import Header from '@/components/layout/header';
import { HeaderSlotProvider } from '@/components/layout/header-slot';
import { MobileTabBar } from '@/components/layout/mobile-nav';
import { StaleDataNote } from '@/components/layout/stale-data-note';
import { FeedbackButton } from '@/features/feedback/components/feedback-button';
import { readGithubConfig } from '@/features/feedback/server/github';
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
            {/* Under 900px the last content clears the bottom tab bar */}
            <div className='relative flex min-w-0 flex-1 flex-col max-[900px]:pr-[env(safe-area-inset-right)] max-[900px]:pb-[calc(56px+env(safe-area-inset-bottom))] max-[900px]:pl-[env(safe-area-inset-left)]'>
              <Header />
              <div className='flex flex-1 flex-col'>
                <StaleDataNote />
                <RouteGate>{children}</RouteGate>
              </div>
              {readGithubConfig() && <FeedbackButton />}
            </div>
            <MobileTabBar />
          </div>
        </HeaderSlotProvider>
      </TenantScopeProvider>
    </KBar>
  );
}
