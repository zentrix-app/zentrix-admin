'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import { toast } from 'sonner';
import { Icons } from '@/components/icons';
import {
  RANGE_SHORT,
  SAVED_VIEW_PARAM,
  SAVED_VIEWS,
  SavedViewId,
  savedViewHref
} from '@/features/analytics/saved-views';
import { cn } from '@/lib/utils';
import {
  sideIconBoxClass,
  sideLabelClass,
  sideLinkActiveClass,
  sideLinkClass
} from './sidebar-nav';

function ViewLinks({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const params = useSearchParams();
  const current = pathname === '/' ? (params.get(SAVED_VIEW_PARAM) ?? SavedViewId.ALL) : null;
  return (
    <div className='flex flex-col gap-0.5'>
      {SAVED_VIEWS.map((view) => {
        const Icon = Icons[view.icon];
        const active = current === view.id;
        return (
          <Link
            key={view.id}
            href={savedViewHref(view.id)}
            onClick={onNavigate}
            aria-current={active ? 'true' : undefined}
            aria-label={`Chế độ xem ${view.label}, ${RANGE_SHORT[view.range]}`}
            className={cn(sideLinkClass, active && sideLinkActiveClass)}
          >
            <span className={cn(sideIconBoxClass, 'bg-z-neutral-soft')}>
              <Icon size={13} />
            </span>
            <span className='min-w-0 flex-1 truncate'>{view.label}</span>
            <span className='num text-z-muted text-[11px]'>{RANGE_SHORT[view.range]}</span>
          </Link>
        );
      })}
    </div>
  );
}

export function SidebarSavedViews({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <nav aria-label='Chế độ xem đã lưu'>
      <div className={cn(sideLabelClass, 'flex items-center justify-between')}>
        Chế độ xem đã lưu
        <button
          type='button'
          aria-label='Lưu chế độ xem hiện tại'
          onClick={() => toast.info('Bản mẫu: chưa lưu được chế độ xem')}
          className='text-z-muted hover:text-z-fg cursor-pointer border-0 bg-transparent p-0 text-sm leading-none'
        >
          +
        </button>
      </div>
      {/* useSearchParams needs a Suspense boundary */}
      <React.Suspense fallback={null}>
        <ViewLinks onNavigate={onNavigate} />
      </React.Suspense>
    </nav>
  );
}
