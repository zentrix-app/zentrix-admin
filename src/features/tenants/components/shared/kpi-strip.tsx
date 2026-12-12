import * as React from 'react';
import { ZCard, zText } from '@/components/zentrix/primitives';
import { cn } from '@/lib/utils';

export enum KpiTone {
  DEFAULT = 'default',
  INFO = 'info',
  WARN = 'warn'
}

const VALUE_TONE: Record<KpiTone, string> = {
  [KpiTone.DEFAULT]: '',
  [KpiTone.INFO]: 'text-z-info',
  [KpiTone.WARN]: 'text-z-warn'
};

export interface KpiStripItem {
  key: string;
  label: string;
  value: React.ReactNode;
  hint?: React.ReactNode;
  tone?: KpiTone;
}

// KPI cells in one card (2×2 on phones); -1px offsets hide each row's outer dividers
export function KpiStrip({ items, ariaLabel }: { items: KpiStripItem[]; ariaLabel: string }) {
  return (
    <ZCard aria-label={ariaLabel} className='overflow-hidden'>
      <div className='-mt-px -ml-px grid grid-cols-[repeat(auto-fit,minmax(180px,1fr))] max-[760px]:grid-cols-2'>
        {items.map((item) => (
          <div
            key={item.key}
            className='border-z-line-soft border-t border-l px-6 py-[18px] max-[760px]:px-4 max-[760px]:py-3.5'
          >
            <div className={zText.eyebrow}>{item.label}</div>
            <div className={cn(zText.mid, 'mt-0.5', VALUE_TONE[item.tone ?? KpiTone.DEFAULT])}>
              {item.value}
            </div>
            {item.hint && <div className='text-z-muted text-[11px]'>{item.hint}</div>}
          </div>
        ))}
      </div>
    </ZCard>
  );
}
