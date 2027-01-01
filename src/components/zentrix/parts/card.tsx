import * as React from 'react';

import { cn } from '@/lib/utils';

/* ---------- Grid ---------- */

const spanClass = {
  3: 'min-[1181px]:col-span-3',
  4: 'min-[1181px]:col-span-4',
  5: 'min-[1181px]:col-span-5',
  6: 'min-[1181px]:col-span-6',
  7: 'min-[1181px]:col-span-7',
  8: 'min-[1181px]:col-span-8',
  12: 'min-[1181px]:col-span-12'
} as const;

export type ZSpan = keyof typeof spanClass;

export function ZGrid({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div data-motion-grid='' className={cn('grid grid-cols-12 gap-5', className)} {...props} />
  );
}

// Column span on wide screens; full width below 1180px
export function zSpan(span: ZSpan = 12): string {
  return cn('col-span-12', spanClass[span]);
}

/* ---------- Card ---------- */

export interface ZCardProps extends React.HTMLAttributes<HTMLElement> {
  tint?: boolean;
  span?: ZSpan;
}

export function ZCard({ tint, span, className, ...props }: ZCardProps) {
  return (
    <section
      className={cn(
        'bg-z-surface border-z-card-line shadow-z-elev flex min-w-0 flex-col rounded-[20px] border',
        tint &&
          'border-z-primary-line [background:linear-gradient(var(--z-primary-softer),var(--z-primary-softer)),var(--z-surface)]',
        span && zSpan(span),
        className
      )}
      {...props}
    />
  );
}

export interface ZCardHeaderProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title'> {
  title: React.ReactNode;
  // Muted line under the title
  subtitle?: React.ReactNode;
  action?: React.ReactNode;
}

export function ZCardHeader({
  title,
  subtitle,
  action,
  className,
  children,
  ...props
}: ZCardHeaderProps) {
  return (
    <div
      className={cn(
        'flex flex-wrap items-center justify-between gap-3 px-6 pt-5 max-[760px]:px-4 max-[760px]:pt-4',
        className
      )}
      {...props}
    >
      {subtitle ? (
        <div className='min-w-0'>
          <h2 className='m-0 text-[15px] font-semibold'>{title}</h2>
          <div className='text-z-muted text-[12px]'>{subtitle}</div>
        </div>
      ) : (
        <h2 className='m-0 text-[15px] font-semibold'>{title}</h2>
      )}
      {action}
      {children}
    </div>
  );
}

export function ZCardBody({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        'flex min-w-0 flex-1 flex-col px-6 pt-4 pb-6 max-[760px]:px-4 max-[760px]:pt-3.5 max-[760px]:pb-[18px]',
        className
      )}
      {...props}
    />
  );
}

/* ---------- Touch helpers ---------- */

// Text-sized link or button with a 44px tall hit area on touch screens; the layout does not move
export const zTouchText =
  'relative pointer-coarse:after:absolute pointer-coarse:after:-inset-x-1.5 pointer-coarse:after:top-1/2 pointer-coarse:after:h-[max(44px,100%)] pointer-coarse:after:-translate-y-1/2';

/* ---------- Text helpers ---------- */

export const zText = {
  eyebrow: 'text-[13px] font-medium text-z-muted',
  big: 'num text-[44px] leading-[1.1] font-bold tracking-[-0.03em] max-[760px]:text-4xl',
  mid: 'num text-[26px] leading-[1.2] font-bold tracking-[-0.02em] max-[760px]:text-[22px]',
  unit: 'text-[15px] font-medium tracking-normal text-z-muted',
  mono: 'font-mono text-[12.5px]',
  label: 'mb-2 block text-[13px] font-semibold',
  link: 'text-z-primary-text font-semibold hover:text-z-fg'
} as const;
