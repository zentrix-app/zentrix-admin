'use client';

import { Slider } from '@/components/ui/slider';
import { zFieldClass } from '@/components/zentrix/primitives';
import { cn } from '@/lib/utils';
import { ROLLOUT_MAX, ROLLOUT_STEP } from '../constants';

const SLIDER_CLASS =
  '[&_[data-slot=slider-track]]:bg-z-surface2 [&_[data-slot=slider-range]]:bg-z-primary [&_[data-slot=slider-thumb]]:border-z-primary [&_[data-slot=slider-thumb]]:bg-z-surface';

interface RolloutControlProps {
  value: number;
  onChange: (value: number) => void;
  disabled?: boolean;
}

function clamp(value: number): number {
  return Math.max(0, Math.min(ROLLOUT_MAX, Math.round(value)));
}

export function RolloutControl({ value, onChange, disabled }: RolloutControlProps) {
  return (
    <div className='flex items-center gap-3'>
      <Slider
        value={[value]}
        min={0}
        max={ROLLOUT_MAX}
        step={ROLLOUT_STEP}
        disabled={disabled}
        onValueChange={([v]) => onChange(clamp(v))}
        className={cn('flex-1', SLIDER_CLASS)}
      />
      <div className='relative w-[84px] shrink-0'>
        <input
          type='number'
          aria-label='Tỷ lệ phát hành (%)'
          min={0}
          max={ROLLOUT_MAX}
          step={ROLLOUT_STEP}
          value={value}
          disabled={disabled}
          onChange={(e) => onChange(clamp(Number(e.target.value)))}
          className={cn(zFieldClass, 'num h-8 pr-7 text-right text-[13px] disabled:opacity-60')}
        />
        <span className='text-z-muted pointer-events-none absolute top-1/2 right-2.5 -translate-y-1/2 text-[12px]'>
          %
        </span>
      </div>
    </div>
  );
}
