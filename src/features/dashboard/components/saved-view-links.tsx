import Link from 'next/link';
import { RANGE_LABEL } from '@/features/analytics/lib/range';
import { SAVED_VIEWS, type SavedViewId, savedViewHref } from '@/features/analytics/saved-views';
import { cn } from '@/lib/utils';

interface SavedViewLinksProps {
  current: SavedViewId;
  onNavigate: () => void;
}

// Preset views above the filter dimensions; each is a plain link, so it can be shared or bookmarked
export function SavedViewLinks({ current, onNavigate }: SavedViewLinksProps) {
  return (
    <nav
      aria-label='Chế độ xem nhanh'
      className='border-z-line-soft col-span-2 flex flex-wrap items-center gap-1.5 border-b p-2.5'
    >
      <span className='text-z-muted mr-1 text-[11px]'>Xem nhanh</span>
      {SAVED_VIEWS.map((view) => (
        <Link
          key={view.id}
          href={savedViewHref(view.id)}
          onClick={onNavigate}
          title={RANGE_LABEL[view.range]}
          aria-current={view.id === current ? 'true' : undefined}
          className={cn(
            'border-z-line text-z-text2 hover:bg-z-hover hover:text-z-fg inline-flex h-7 items-center rounded-full border px-2.5 text-[12px] font-medium pointer-coarse:h-11 pointer-coarse:px-3.5',
            view.id === current && 'border-z-primary-line bg-z-primary-softer text-z-fg'
          )}
        >
          {view.label}
        </Link>
      ))}
    </nav>
  );
}
