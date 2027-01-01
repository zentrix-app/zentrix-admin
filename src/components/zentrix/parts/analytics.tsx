import * as React from 'react';
import Link from 'next/link';

import { cn } from '@/lib/utils';

/* ---------- Delta (trend arrow + change) ---------- */

export enum ZTrend {
  UP = 'UP',
  DOWN = 'DOWN',
  FLAT = 'FLAT'
}

export interface ZDeltaValue {
  label: string;
  trend: ZTrend;
  // Whether this direction is good news (e.g. a falling refund rate)
  positive: boolean;
  // Muted trailing text, e.g. "tăng so với kỳ trước"
  hint?: string;
}

const TREND_ARROW: Record<ZTrend, string> = {
  [ZTrend.UP]: '▲',
  [ZTrend.DOWN]: '▼',
  [ZTrend.FLAT]: '■'
};

export function ZDelta({ delta, className }: { delta: ZDeltaValue; className?: string }) {
  const tone =
    delta.trend === ZTrend.FLAT
      ? 'text-z-muted'
      : delta.positive
        ? 'text-z-up-text'
        : 'text-z-down-text';
  return (
    <span className={cn('num text-[12px] font-semibold', tone, className)}>
      <span aria-hidden='true'>{TREND_ARROW[delta.trend]}</span> {delta.label}
      {delta.hint && <span className='text-z-muted font-medium'> {delta.hint}</span>}
    </span>
  );
}

/* ---------- KPI tabs (selectable metrics above one chart) ---------- */

export interface ZKpiItem<T extends string> {
  key: T;
  label: React.ReactNode;
  value: React.ReactNode;
  unit?: React.ReactNode;
  delta?: ZDeltaValue;
}

export interface ZKpiTabsProps<T extends string> {
  items: ZKpiItem<T>[];
  value: T;
  onValueChange: (key: T) => void;
  ariaLabel: string;
  // Id of the tabpanel the tabs control
  panelId?: string;
  className?: string;
}

export function ZKpiTabs<T extends string>({
  items,
  value,
  onValueChange,
  ariaLabel,
  panelId,
  className
}: ZKpiTabsProps<T>) {
  const refs = React.useRef<(HTMLButtonElement | null)[]>([]);
  // Arrow keys move between tabs (roving tabindex)
  const onKeyDown = (e: React.KeyboardEvent, index: number) => {
    const step = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const next = (index + step + items.length) % items.length;
    onValueChange(items[next].key);
    refs.current[next]?.focus();
  };
  return (
    <div
      role='tablist'
      aria-label={ariaLabel}
      className={cn(
        // Scrolls instead of clipping when five 150px tabs don't fit (e.g. 901–1060px beside the sidebar)
        'border-z-card-line bg-z-surface grid auto-cols-fr grid-flow-col overflow-x-auto rounded-2xl border max-[860px]:flex',
        className
      )}
    >
      {items.map((item, i) => {
        const on = item.key === value;
        return (
          <button
            key={item.key}
            ref={(el) => {
              refs.current[i] = el;
            }}
            type='button'
            role='tab'
            aria-selected={on}
            aria-controls={panelId}
            tabIndex={on ? 0 : -1}
            onClick={() => onValueChange(item.key)}
            onKeyDown={(e) => onKeyDown(e, i)}
            className={cn(
              // In the scrolling row a tab grows with its figure, so long amounts never run into the next one
              'border-z-line-soft relative flex min-w-[150px] cursor-pointer flex-col items-start gap-1.5 border-l px-[18px] py-4 text-left first:border-l-0 max-[860px]:min-w-[160px] max-[860px]:flex-[1_0_auto]',
              on
                ? 'bg-z-primary-softer after:bg-z-primary after:absolute after:inset-x-[18px] after:bottom-0 after:h-0.5 after:rounded-sm'
                : 'hover:bg-z-hover'
            )}
          >
            <span className='text-z-muted text-[12px] font-medium'>{item.label}</span>
            <span className='num text-z-fg text-2xl leading-[1.15] font-bold tracking-[-0.02em]'>
              {item.value}
              {item.unit && (
                <span className='text-z-muted ml-1 text-[11px] font-medium tracking-normal'>
                  {item.unit}
                </span>
              )}
            </span>
            {item.delta && <ZDelta delta={item.delta} />}
          </button>
        );
      })}
    </div>
  );
}

/* ---------- Bar list (breakdown rows with proportional fill) ---------- */

export type ZBarTone = 'pri' | 'warn' | 'down';

const fillTone: Record<ZBarTone, string> = {
  pri: 'bg-z-primary-soft',
  warn: 'bg-z-warn-soft',
  down: 'bg-z-down-soft'
};

export interface ZBarListItem {
  key: string;
  label: React.ReactNode;
  value: number;
  display?: React.ReactNode;
  // Share column, e.g. "24%"
  share?: React.ReactNode;
  icon?: React.ReactNode;
  href?: string;
  onSelect?: () => void;
  selected?: boolean;
  tone?: ZBarTone;
}

export interface ZBarListProps {
  items: ZBarListItem[];
  className?: string;
}

function BarRow({ item, max }: { item: ZBarListItem; max: number }) {
  const width = max > 0 ? (item.value / max) * 100 : 0;
  const body = (
    <>
      <span
        aria-hidden='true'
        className={cn('absolute inset-y-0 left-0 rounded-lg', fillTone[item.tone ?? 'pri'])}
        style={{ width: `${width}%` }}
      />
      {item.icon && <span className='relative flex'>{item.icon}</span>}
      <span className='relative min-w-0 flex-1 truncate font-medium'>{item.label}</span>
      <span className='num relative font-semibold'>{item.display ?? item.value}</span>
      {item.share !== undefined && (
        <span className='num text-z-muted relative w-11 text-right text-[11px]'>{item.share}</span>
      )}
    </>
  );
  const cls = cn(
    'text-z-fg relative flex h-[34px] pointer-coarse:h-11 w-full items-center gap-2.5 rounded-lg px-2.5 text-left text-[13px]',
    item.selected && 'outline-z-primary-line outline-1'
  );
  if (item.href) {
    return (
      <Link href={item.href} className={cn(cls, 'hover:bg-z-hover hover:text-z-fg')}>
        {body}
      </Link>
    );
  }
  if (item.onSelect) {
    return (
      <button
        type='button'
        onClick={item.onSelect}
        aria-pressed={item.selected}
        className={cn(cls, 'hover:bg-z-hover cursor-pointer border-0 bg-transparent')}
      >
        {body}
      </button>
    );
  }
  return <div className={cls}>{body}</div>;
}

export function ZBarList({ items, className }: ZBarListProps) {
  const max = Math.max(0, ...items.map((i) => i.value));
  return (
    <div className={cn('flex flex-col gap-1', className)}>
      {items.map((item) => (
        <BarRow key={item.key} item={item} max={max} />
      ))}
    </div>
  );
}
