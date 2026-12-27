'use client';

import * as React from 'react';

import { cn } from '@/lib/utils';
import { gsap, MOTION_OK, useGSAP } from './motion';

export interface ZSegmentOption<T extends string> {
  value: T;
  label: React.ReactNode;
  // How many rows the option holds
  count?: number;
}

export interface ZSegmentedProps<T extends string> {
  value: T;
  onValueChange: (value: T) => void;
  options: ZSegmentOption<T>[];
  ariaLabel: string;
  // xs: compact tabs inside card headers
  size?: 'md' | 'xs';
  className?: string;
}

const SEG_SIZE = {
  md: {
    root: 'rounded-xl p-1',
    pill: 'top-1 bottom-1 rounded-[9px]',
    btn: 'h-8 rounded-[9px] px-3.5 text-[13px] pointer-coarse:h-11 pointer-coarse:min-w-11'
  },
  xs: {
    root: 'rounded-[10px] p-[3px]',
    pill: 'top-[3px] bottom-[3px] rounded-[7px]',
    btn: 'h-[26px] rounded-[7px] px-2.5 text-[12px] pointer-coarse:h-11 pointer-coarse:min-w-11 pointer-coarse:px-3'
  }
} as const;

export function ZSegmented<T extends string>({
  value,
  onValueChange,
  options,
  ariaLabel,
  size = 'md',
  className
}: ZSegmentedProps<T>) {
  const sz = SEG_SIZE[size];
  const root = React.useRef<HTMLDivElement>(null);
  const pill = React.useRef<HTMLSpanElement>(null);
  // Until measured, the active button paints its own background (SSR / first frame)
  const [ready, setReady] = React.useState(false);
  const animate = React.useRef(false);

  const place = React.useCallback((withMotion: boolean) => {
    const container = root.current;
    const indicator = pill.current;
    const active = container?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (!container || !indicator || !active) return;
    const to = { x: active.offsetLeft, width: active.offsetWidth };
    const reduce = !window.matchMedia(MOTION_OK).matches;
    if (withMotion && !reduce) {
      gsap.to(indicator, { ...to, duration: 0.38, ease: 'power3.out', overwrite: true });
    } else {
      gsap.set(indicator, to);
    }
  }, []);

  useGSAP(
    () => {
      place(animate.current);
      animate.current = true;
      setReady(true);
    },
    { dependencies: [value, options.length], scope: root }
  );

  // Labels can change width (counts, locale)
  React.useEffect(() => {
    const container = root.current;
    if (!container || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => place(false));
    ro.observe(container);
    return () => ro.disconnect();
  }, [place]);

  return (
    <div
      ref={root}
      role='group'
      aria-label={ariaLabel}
      className={cn(
        // Scrolls inside its box instead of overflowing narrow parents
        'bg-z-surface border-z-line relative inline-flex max-w-full gap-0.5 overflow-x-auto border [scrollbar-width:none]',
        sz.root,
        className
      )}
    >
      <span
        ref={pill}
        aria-hidden='true'
        className={cn(
          'bg-z-surface2 pointer-events-none absolute left-0',
          sz.pill,
          !ready && 'opacity-0'
        )}
      />
      {options.map((opt) => {
        const on = opt.value === value;
        return (
          <button
            key={opt.value}
            type='button'
            aria-pressed={on}
            onClick={() => onValueChange(opt.value)}
            className={cn(
              'relative z-[1] shrink-0 cursor-pointer border-0 bg-transparent font-medium transition-colors duration-200',
              sz.btn,
              on ? 'text-z-fg font-semibold' : 'text-z-muted hover:text-z-fg',
              on && !ready && 'bg-z-surface2'
            )}
          >
            {opt.label}
            {opt.count !== undefined && (
              <span className='num text-z-muted ml-1.5 font-medium'>{opt.count}</span>
            )}
          </button>
        );
      })}
    </div>
  );
}
