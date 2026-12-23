import { ZBar } from '@/components/zentrix/primitives';
import { UNLIMITED_LABEL } from '@/features/plans/constants';
import { formatCount, formatLimit } from '@/features/plans/utils';
import { USAGE_METRIC_LABEL } from '@/features/subscriptions/constants';
import { HealthLevel } from '@/features/tenants/api/types';
import { cn } from '@/lib/utils';
import { USAGE_BAR_COLOR, UNLIMITED_SHORT } from '../constants';
import type { MetricUsage } from '../types';
import { formatCompact, formatRatio } from '../utils';

const LEVEL_TEXT: Partial<Record<HealthLevel, string>> = {
  [HealthLevel.WARN]: 'text-z-warn-text',
  [HealthLevel.DOWN]: 'text-z-down-text'
};

// Table cell: compact value / limit with a thin bar
export function UsageCellMeter({ usage }: { usage: MetricUsage }) {
  const unlimited = usage.limit === null;
  // Without a plan there is no cap to compare with, which is not the same as unlimited
  if (usage.level === HealthLevel.NONE) {
    return <span className='num text-[12.5px] font-semibold'>{formatCount(usage.value)}</span>;
  }
  return (
    <div
      className='min-w-[112px]'
      title={`${formatCount(usage.value)} / ${formatLimit(usage.limit)}`}
    >
      <div className='num text-[12.5px]'>
        <span className={cn('font-semibold', LEVEL_TEXT[usage.level])}>
          {formatCompact(usage.value)}
        </span>
        <span className='text-z-muted'>
          {' / '}
          {unlimited ? UNLIMITED_SHORT : formatCompact(usage.limit ?? 0)}
        </span>
        {unlimited && <span className='sr-only'>{UNLIMITED_LABEL}</span>}
      </div>
      {!unlimited && (
        <ZBar
          className='mt-1'
          value={usage.ratio * 100}
          color={USAGE_BAR_COLOR[usage.level]}
          aria-hidden='true'
        />
      )}
    </div>
  );
}

// Detail sheet row: full numbers, percent and bar
export function UsageDetailMeter({ usage }: { usage: MetricUsage }) {
  const unlimited = usage.limit === null;
  return (
    <div className='border-z-line-soft border-t py-3 first:border-t-0'>
      <div className='flex items-baseline justify-between gap-3 text-[13px]'>
        <span className='text-z-text2'>{USAGE_METRIC_LABEL[usage.metric]}</span>
        <span className='num'>
          <span className={cn('font-semibold', LEVEL_TEXT[usage.level])}>
            {formatCount(usage.value)}
          </span>
          {usage.level !== HealthLevel.NONE && (
            <span className='text-z-muted'> / {formatLimit(usage.limit)}</span>
          )}
        </span>
      </div>
      {!unlimited && (
        <div className='mt-1.5 flex items-center gap-2.5'>
          <ZBar
            className='flex-1'
            value={usage.ratio * 100}
            color={USAGE_BAR_COLOR[usage.level]}
            role='progressbar'
            aria-label={USAGE_METRIC_LABEL[usage.metric]}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.min(100, Math.round(usage.ratio * 100))}
            aria-valuetext={formatRatio(usage.ratio)}
          />
          <span className={cn('num w-11 text-right text-[12px]', LEVEL_TEXT[usage.level])}>
            {formatRatio(usage.ratio)}
          </span>
        </div>
      )}
    </div>
  );
}
