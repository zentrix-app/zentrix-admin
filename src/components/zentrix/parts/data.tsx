import * as React from 'react';

import { cn } from '@/lib/utils';

/* ---------- Progress bar ---------- */

export interface ZBarProps extends React.HTMLAttributes<HTMLDivElement> {
  value: number;
  color?: string;
}

export function ZBar({ value, color, className, ...props }: ZBarProps) {
  return (
    <div className={cn('bg-z-surface2 h-1.5 overflow-hidden rounded-full', className)} {...props}>
      <span
        data-motion-bar=''
        suppressHydrationWarning
        className='bg-z-primary block h-full rounded-full'
        style={{ width: `${Math.max(0, Math.min(100, value))}%`, background: color }}
      />
    </div>
  );
}

/* ---------- Key/value row ---------- */

export interface ZKvProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'children'> {
  label: React.ReactNode;
  value: React.ReactNode;
}

export function ZKv({ label, value, className, ...props }: ZKvProps) {
  return (
    <div
      className={cn(
        'border-z-line-soft flex items-baseline justify-between gap-3 border-t py-2.5 first:border-t-0',
        className
      )}
      {...props}
    >
      <span className='text-z-muted'>{label}</span>
      <span className='num'>{value}</span>
    </div>
  );
}

/* ---------- Table ---------- */

export interface ZTableProps extends React.TableHTMLAttributes<HTMLTableElement> {
  wrapperClassName?: string;
  // On phones each row becomes a two-column card, placed by the `slot` of its cells
  cards?: boolean;
}

// Every row a grid; the selected and hover tints would only colour single cells there
const CARD_TABLE = cn(
  'max-[760px]:block max-[760px]:[&>thead]:hidden max-[760px]:[&>tbody]:block max-[760px]:[&_td]:bg-transparent!',
  'max-[760px]:[&>tbody>tr]:relative max-[760px]:[&>tbody>tr]:grid max-[760px]:[&>tbody>tr]:grid-flow-dense max-[760px]:[&>tbody>tr]:grid-cols-[minmax(0,1fr)_auto] max-[760px]:[&>tbody>tr]:items-center max-[760px]:[&>tbody>tr]:gap-x-3 max-[760px]:[&>tbody>tr]:gap-y-1.5',
  'max-[760px]:[&>tbody>tr]:border-z-line-soft max-[760px]:[&>tbody>tr]:border-b max-[760px]:[&>tbody>tr]:px-4 max-[760px]:[&>tbody>tr]:py-3 max-[760px]:[&>tbody>tr:active]:bg-z-hover max-[760px]:[&>tbody>tr:last-child]:border-b-0'
);

// Side-scrolling table: the first column stays in view, so every figure keeps its row name
const SCROLL_TABLE =
  'max-[760px]:[&_tr>:first-child:not([colspan])]:bg-z-surface max-[760px]:[&_tr>:first-child:not([colspan])]:sticky max-[760px]:[&_tr>:first-child:not([colspan])]:left-0 max-[760px]:[&_tr>:first-child:not([colspan])]:z-[1] max-[760px]:[&_tr>:first-child:not([colspan])]:max-w-[44vw] max-[760px]:[&_tr>:first-child:not([colspan])]:whitespace-normal';

// Column of running text in a side-scrolling table; without it phones squeeze the text to one word a line
export const zTextCol = 'max-[760px]:min-w-[40vw]';

// A shade on the right edge while there is more to scroll to; the surface colour covers it at the end
const SCROLL_HINT =
  'max-[760px]:[background:linear-gradient(to_left,var(--z-surface)_24px,transparent)_right/48px_100%_no-repeat_local,linear-gradient(to_left,var(--z-line2),transparent)_right/14px_100%_no-repeat_scroll]';

export function ZTable({ className, wrapperClassName, cards, ...props }: ZTableProps) {
  return (
    <div className={cn('overflow-x-auto', !cards && SCROLL_HINT, wrapperClassName)}>
      <table
        className={cn(
          'w-full border-collapse [&_tbody_tr:hover_td]:bg-z-hover [&_tbody_tr:last-child_td]:border-b-0',
          cards ? CARD_TABLE : SCROLL_TABLE,
          className
        )}
        {...props}
      />
    </div>
  );
}

/* ---------- Table cells ---------- */

// Place in the phone card: name and main figure on top, the rest in pairs below
export type ZCellSlot = 'title' | 'value' | 'start' | 'end' | 'full' | 'hidden';

const SLOT_CLASS: Record<ZCellSlot, string> = {
  title: 'max-[760px]:col-start-1 max-[760px]:row-start-1',
  value: 'max-[760px]:col-start-2 max-[760px]:row-start-1 max-[760px]:text-right',
  start: 'max-[760px]:col-start-1 max-[760px]:text-left',
  end: 'max-[760px]:col-start-2 max-[760px]:text-right',
  full: 'max-[760px]:col-span-full',
  hidden: 'max-[760px]:hidden'
};

// Whole card as the hit area of its main button or link
export const zCardHit = 'max-[760px]:after:absolute max-[760px]:after:inset-0';

export interface ZCellProps extends React.TdHTMLAttributes<HTMLTableCellElement> {
  align?: 'left' | 'right';
}

export interface ZTdProps extends ZCellProps {
  slot?: ZCellSlot;
  // Column name in front of the value, for cards without a header row
  label?: string;
}

export function ZTh({ align = 'left', className, ...props }: ZCellProps) {
  return (
    <th
      className={cn(
        'border-z-line text-z-muted border-b px-3 py-2.5 text-[12px] font-medium whitespace-nowrap first:pl-6 last:pr-6 max-[760px]:first:pl-4 max-[760px]:last:pr-4',
        align === 'right' ? 'text-right' : 'text-left',
        className
      )}
      {...(props as React.ThHTMLAttributes<HTMLTableCellElement>)}
    />
  );
}

export function ZTd({ align = 'left', slot, label, className, children, ...props }: ZTdProps) {
  return (
    <td
      className={cn(
        'border-z-line-soft border-b px-3 py-3.5 align-middle whitespace-nowrap first:pl-6 last:pr-6',
        slot
          ? 'max-[760px]:min-w-0 max-[760px]:border-b-0 max-[760px]:p-0! max-[760px]:whitespace-normal'
          : 'max-[760px]:first:pl-4 max-[760px]:last:pr-4',
        align === 'right' && 'num text-right',
        slot && SLOT_CLASS[slot],
        className
      )}
      {...props}
    >
      {label && (
        <span className='text-z-muted mr-1.5 text-[12px] font-normal min-[760px]:hidden'>
          {label}
        </span>
      )}
      {children}
    </td>
  );
}
