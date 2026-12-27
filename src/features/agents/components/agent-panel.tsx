'use client';

import * as React from 'react';
import { Sheet, SheetContent, SheetDescription, SheetTitle } from '@/components/ui/sheet';
import { useIsMobile } from '@/hooks/use-mobile';
import { AgentDetail, type AgentDetailProps } from './agent-detail';

type AgentPanelProps = Omit<AgentDetailProps, 'Title'>;

// Floating right panel per the canvas; a Sheet at phone width
export function AgentPanel(props: AgentPanelProps) {
  const isPhone = useIsMobile();
  const { onClose, agent } = props;

  React.useEffect(() => {
    if (isPhone) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isPhone, onClose]);

  if (isPhone) {
    return (
      <Sheet open onOpenChange={(open) => !open && onClose()}>
        {/* Hide the built-in close; AgentDetail renders the canvas one */}
        <SheetContent className='bg-z-surface border-z-line text-z-fg w-full gap-0 p-0 sm:max-w-md [&>button:last-child]:hidden [&>div:last-of-type]:pb-[max(12px,env(safe-area-inset-bottom))]'>
          <SheetDescription className='sr-only'>Chi tiết đại lý {agent.name}</SheetDescription>
          <AgentDetail {...props} Title={SheetTitle} />
        </SheetContent>
      </Sheet>
    );
  }

  return (
    <aside
      aria-label={`Chi tiết ${agent.name}`}
      className='bg-z-surface border-z-line shadow-z-pop fixed top-[150px] right-6 z-20 flex max-h-[calc(100dvh-170px)] w-[360px] flex-col overflow-hidden rounded-[20px] border max-[900px]:top-[72px] max-[900px]:right-3 max-[900px]:left-3 max-[900px]:max-h-[calc(100dvh-92px)] max-[900px]:w-auto'
    >
      <AgentDetail {...props} />
    </aside>
  );
}
