'use client';

import * as React from 'react';
import { Sheet, SheetContent, SheetTitle } from '@/components/ui/sheet';
import { useIsMobile } from '@/hooks/use-mobile';
import type { PanelTarget } from '../breakdown-items';
import type { OverviewModel } from '../hooks/use-overview-data';
import { computePanel } from '../panel-data';
import { DetailPanelBody } from './detail-panel-body';

interface DetailPanelProps {
  model: OverviewModel;
  target: PanelTarget | null;
  onClose: () => void;
  onFilter: (target: PanelTarget) => void;
}

// Floating panel on the right; a bottom sheet at phone width
export function DetailPanel({ model, target, onClose, onFilter }: DetailPanelProps) {
  const isMobile = useIsMobile();
  const titleId = React.useId();
  const ref = React.useRef<HTMLElement>(null);
  const data = target ? computePanel(model, target) : null;
  const subtitle = `${model.win.length} ngày · ${model.win.span}`;

  React.useEffect(() => {
    if (!target || isMobile) return;
    ref.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [target, isMobile, onClose]);

  if (!target || !data) return null;
  const filter = () => onFilter(target);

  if (isMobile) {
    return (
      <Sheet open onOpenChange={(open) => !open && onClose()}>
        <SheetContent
          side='bottom'
          aria-describedby={undefined}
          className='bg-z-surface border-z-line max-h-[85dvh] gap-0 overflow-y-auto rounded-t-[20px] p-0'
        >
          <SheetTitle className='sr-only'>Chi tiết {data.title}</SheetTitle>
          <DetailPanelBody
            data={data}
            dim={target.dim}
            subtitle={subtitle}
            titleId={titleId}
            onFilter={filter}
          />
        </SheetContent>
      </Sheet>
    );
  }

  return (
    <aside
      ref={ref}
      tabIndex={-1}
      aria-label={`Chi tiết ${data.title}`}
      className='bg-z-surface border-z-line shadow-z-pop fixed top-24 right-6 z-30 flex max-h-[calc(100dvh-120px)] w-[360px] max-[900px]:top-[72px] max-[900px]:right-3 max-[900px]:left-3 max-[900px]:w-auto flex-col overflow-y-auto rounded-[20px] border outline-none'
    >
      <DetailPanelBody
        data={data}
        dim={target.dim}
        subtitle={subtitle}
        titleId={titleId}
        onFilter={filter}
        onClose={onClose}
      />
    </aside>
  );
}
