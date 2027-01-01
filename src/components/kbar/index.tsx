'use client';

import * as React from 'react';
import { KBarAnimator, KBarPortal, KBarPositioner, KBarProvider, KBarSearch } from 'kbar';
import { useRouter } from 'next/navigation';
import { visibleNavGroups } from '@/config/admin-nav-config';
import { useCurrentAdmin } from '@/features/team/hooks/use-current-admin';
import RenderResults from './render-result';

export interface KBarProps {
  children: React.ReactNode;
}

export default function KBar({ children }: KBarProps) {
  const router = useRouter();
  const { can } = useCurrentAdmin();

  const actions = React.useMemo(
    () =>
      visibleNavGroups(can).flatMap((group) =>
        // Every page stays searchable by its own name
        group.items
          .flatMap((item) => item.tabs ?? [item])
          .map((page) => ({
            id: `nav:${page.url}`,
            name: page.title,
            keywords: page.description,
            section: group.label,
            subtitle: page.description,
            perform: () => router.push(page.url)
          }))
      ),
    [router, can]
  );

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
                defaultPlaceholder='Tìm màn hình hoặc thao tác…'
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
