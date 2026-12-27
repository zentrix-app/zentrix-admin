import * as React from 'react';
import Link from 'next/link';

import { cn } from '@/lib/utils';
import { HealthLevel } from '@/features/tenants/api/types';
import { ZIconTile, type ZAvatarTone } from './badges';
import { zText } from './card';

/* ---------- Health indicator (dot + label) ---------- */

const healthTone: Record<HealthLevel, { text: string; dot: string }> = {
  [HealthLevel.OK]: { text: 'text-z-up-text', dot: 'bg-z-up' },
  [HealthLevel.WARN]: { text: 'text-z-warn-text', dot: 'bg-z-warn' },
  [HealthLevel.DOWN]: { text: 'text-z-down-text', dot: 'bg-z-down' },
  [HealthLevel.INFO]: { text: 'text-z-info-text', dot: 'bg-z-info' },
  [HealthLevel.NONE]: { text: 'text-z-muted', dot: 'bg-z-line2' }
};

export interface ZHealthProps extends React.HTMLAttributes<HTMLSpanElement> {
  level: HealthLevel;
}

export function ZHealth({ level, className, children, ...props }: ZHealthProps) {
  if (level === HealthLevel.NONE) {
    return <span className={cn('text-z-muted text-[11px]', className)}>{children ?? '—'}</span>;
  }
  const tone = healthTone[level];
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 text-[12px] font-semibold',
        tone.text,
        className
      )}
      {...props}
    >
      <span aria-hidden='true' className={cn('size-2 shrink-0 rounded-full', tone.dot)} />
      {children}
    </span>
  );
}

/* ---------- Tenant mark (exchange logo tile) ---------- */

const markTone: Record<ZAvatarTone, string> = {
  1: 'bg-z-av1-bg text-z-av1',
  2: 'bg-z-av2-bg text-z-av2',
  3: 'bg-z-av3-bg text-z-av3',
  4: 'bg-z-av4-bg text-z-av4',
  5: 'bg-z-av5-bg text-z-av5'
};

export interface ZTenantMarkProps extends React.HTMLAttributes<HTMLSpanElement> {
  initial: string;
  // Exchange brand yellow when omitted
  tone?: ZAvatarTone;
  size?: 'sm' | 'md' | 'lg';
}

const markSize = {
  sm: 'size-7 rounded-lg text-[12px]',
  md: 'size-9 rounded-[10px] text-[15px]',
  lg: 'size-14 rounded-2xl text-[24px]'
} as const;

export function ZTenantMark({ initial, tone, size = 'sm', className, ...props }: ZTenantMarkProps) {
  return (
    <span
      aria-hidden='true'
      className={cn(
        'inline-flex shrink-0 items-center justify-center font-extrabold',
        markSize[size],
        tone ? markTone[tone] : 'bg-z-exchange text-z-on-exchange',
        className
      )}
      {...props}
    >
      {initial}
    </span>
  );
}

/* ---------- Underline tabs (route or state driven) ---------- */

export interface ZTabItem<T extends string> {
  value: T;
  label: React.ReactNode;
  // A zero is not shown
  count?: number;
  // Grey count for rows nobody has to act on
  quiet?: boolean;
  // Small second line, e.g. the sum of the rows behind the tab
  note?: React.ReactNode;
  href?: string;
}

export interface ZTabsProps<T extends string> {
  items: ZTabItem<T>[];
  value: T;
  onChange?: (value: T) => void;
  ariaLabel: string;
  className?: string;
}

const tabClass =
  'text-z-muted inline-flex h-11 cursor-pointer items-center gap-2 border-b-2 border-transparent bg-transparent px-3.5 font-medium whitespace-nowrap hover:text-z-fg';
const tabActiveClass = 'text-z-fg border-z-primary font-semibold';
const tabCountClass =
  'inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[11px] font-bold';
const tabCountTone = {
  work: 'bg-z-warn-soft text-z-warn-text',
  quiet: 'bg-z-neutral-soft text-z-text2'
} as const;

export function ZTabs<T extends string>({
  items,
  value,
  onChange,
  ariaLabel,
  className
}: ZTabsProps<T>) {
  const hasNotes = items.some((item) => item.note);
  const nav = React.useRef<HTMLElement>(null);
  const placed = React.useRef('');
  // On a narrow screen the open tab may lie outside the scroll box; tabs also grow when their counts arrive.
  // Once per such change, so it never undoes a scroll by hand
  const layout = [value, ...items.map((item) => item.count)].join();
  React.useEffect(() => {
    const box = nav.current;
    const tab = box?.querySelector('[aria-current="page"], [aria-pressed="true"]');
    if (!box || !tab || placed.current === layout) return;
    placed.current = layout;
    const [outer, inner] = [box.getBoundingClientRect(), tab.getBoundingClientRect()];
    if (inner.left < outer.left || inner.right > outer.right) {
      box.scrollLeft += inner.left - outer.left - (outer.width - inner.width) / 2;
    }
  }, [layout]);
  return (
    <nav
      ref={nav}
      aria-label={ariaLabel}
      // Baseline as an inset shadow so the scroll box never clips the active underline
      className={cn('flex gap-1 overflow-x-auto shadow-[inset_0_-1px_0_var(--z-line)]', className)}
    >
      {items.map((item) => {
        const active = item.value === value;
        const label = (
          <span className='inline-flex items-center gap-2'>
            {item.label}
            {item.count ? (
              <span className={cn(tabCountClass, tabCountTone[item.quiet ? 'quiet' : 'work'])}>
                {item.count}
              </span>
            ) : null}
          </span>
        );
        const content = item.note ? (
          <span className='flex flex-col items-start'>
            {label}
            <span className='num text-z-muted text-[11px] font-medium'>{item.note}</span>
          </span>
        ) : (
          label
        );
        const cls = cn(tabClass, hasNotes && 'h-14 px-2.5', active && tabActiveClass);
        return item.href ? (
          <Link
            key={item.value}
            href={item.href}
            className={cls}
            aria-current={active ? 'page' : undefined}
          >
            {content}
          </Link>
        ) : (
          <button
            key={item.value}
            type='button'
            className={cls}
            aria-pressed={active}
            onClick={() => onChange?.(item.value)}
          >
            {content}
          </button>
        );
      })}
    </nav>
  );
}

/* ---------- KPI card ---------- */

export interface ZStatCardProps extends Omit<React.HTMLAttributes<HTMLElement>, 'title'> {
  label: React.ReactNode;
  value: React.ReactNode;
  unit?: React.ReactNode;
  hint?: React.ReactNode;
  icon?: React.ReactNode;
}

export function ZStatCard({ label, value, unit, hint, icon, className, ...props }: ZStatCardProps) {
  return (
    <section
      className={cn(
        'bg-z-surface border-z-card-line shadow-z-elev flex min-w-0 flex-col gap-1.5 rounded-[20px] border px-6 py-5',
        className
      )}
      {...props}
    >
      <div className='flex items-center justify-between'>
        <span className={zText.eyebrow}>{label}</span>
        {icon && (
          <ZIconTile size='sm' tone='neu'>
            {icon}
          </ZIconTile>
        )}
      </div>
      <div className={zText.mid}>
        {value} {unit && <span className={cn(zText.unit, 'text-[13px]')}>{unit}</span>}
      </div>
      {hint && <div className='text-z-muted text-[11px]'>{hint}</div>}
    </section>
  );
}
