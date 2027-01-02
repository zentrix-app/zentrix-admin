import * as React from 'react';
import { ZCard, zText } from '@/components/zentrix/primitives';
import { cn } from '@/lib/utils';

export interface StatStripItem {
  key: string;
  label: React.ReactNode;
  value: React.ReactNode;
  unit?: React.ReactNode;
  // Warn-tinted cell for the figure that needs attention
  highlight?: boolean;
  valueClassName?: string;
}

interface StatStripProps {
  items: StatStripItem[];
  ariaLabel: string;
  // One cell a line on phones, for exact figures too long for half the screen
  stacked?: boolean;
}

// One card split into KPI cells, wrapping on narrow screens; 2 columns on phones
export function StatStrip({ items, ariaLabel, stacked }: StatStripProps) {
  return (
    <ZCard aria-label={ariaLabel} className='overflow-hidden'>
      {/* Cells draw left/top rules; the -1px offset hides them on the card edge when rows wrap */}
      <div
        className={cn(
          '-mt-px -ml-px grid grid-cols-[repeat(auto-fit,minmax(180px,1fr))]',
          stacked ? 'max-[760px]:grid-cols-1' : 'max-[760px]:grid-cols-2'
        )}
      >
        {items.map((item) => (
          <div
            key={item.key}
            className={cn(
              'border-z-line-soft min-w-0 border-t border-l px-6 py-[18px] max-[760px]:px-4 max-[760px]:py-3.5',
              item.highlight && 'bg-z-warn-soft'
            )}
          >
            <div className={cn(zText.eyebrow, item.highlight && 'text-z-warn-text')}>
              {item.label}
            </div>
            <div className={cn(zText.mid, 'mt-0.5', item.valueClassName)}>
              {item.value}{' '}
              {item.unit && <span className={cn(zText.unit, 'text-[13px]')}>{item.unit}</span>}
            </div>
          </div>
        ))}
      </div>
    </ZCard>
  );
}
