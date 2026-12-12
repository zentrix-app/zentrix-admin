'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  ZBarList,
  type ZBarListItem,
  ZCard,
  ZSegmented,
  type ZSegmentOption
} from '@/components/zentrix/primitives';
import { BREAKDOWN_TOP } from '../constants';

export interface BreakdownFooter {
  label: string;
  href?: string;
  // Expandable cards toggle between top rows and every row
  collapseLabel?: string;
}

interface BreakdownCardProps<T extends string> {
  title: string;
  segment: { value: T; options: ZSegmentOption<T>[]; onChange: (v: T) => void };
  column: string;
  valueLabel: string;
  items: ZBarListItem[];
  empty: string;
  footer: BreakdownFooter;
}

// Canvas breakdown card: segmented header, column labels, bar rows, footer link
export function BreakdownCard<T extends string>({
  title,
  segment,
  column,
  valueLabel,
  items,
  empty,
  footer
}: BreakdownCardProps<T>) {
  const [expanded, setExpanded] = React.useState(false);
  const shown = expanded ? items : items.slice(0, BREAKDOWN_TOP);
  const canExpand = !footer.href && items.length > BREAKDOWN_TOP;
  const linkClass = 'text-z-primary-text hover:text-z-fg text-[11px] font-semibold';

  return (
    <ZCard aria-label={title}>
      <div className='flex flex-wrap items-center justify-between gap-2 px-[18px] pt-4'>
        <h2 className='m-0 text-[14px] font-semibold'>{title}</h2>
        <ZSegmented
          size='xs'
          ariaLabel={title}
          value={segment.value}
          options={segment.options}
          onValueChange={segment.onChange}
        />
      </div>
      <div className='text-z-muted flex justify-between px-7 pt-3 pb-1.5 text-[11px]'>
        <span>{column}</span>
        <span>{valueLabel} · tỉ lệ</span>
      </div>
      <div className='px-[18px]'>
        {shown.length ? (
          <ZBarList items={shown} />
        ) : (
          <p className='text-z-muted px-2.5 py-3 text-[12px]'>{empty}</p>
        )}
      </div>
      <div className='mt-auto px-[18px] pt-2.5 pb-3.5'>
        {footer.href ? (
          <Link href={footer.href} className={linkClass}>
            {footer.label}
          </Link>
        ) : (
          canExpand && (
            <button
              type='button'
              aria-expanded={expanded}
              onClick={() => setExpanded((v) => !v)}
              className={`${linkClass} cursor-pointer border-0 bg-transparent p-0`}
            >
              {expanded ? footer.collapseLabel : footer.label}
            </button>
          )
        )}
      </div>
    </ZCard>
  );
}
