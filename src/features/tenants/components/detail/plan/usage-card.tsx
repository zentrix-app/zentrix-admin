import Link from 'next/link';
import { Icons } from '@/components/icons';
import {
  ZBar,
  ZCard,
  ZCardBody,
  ZCardHeader,
  ZHealth,
  zText
} from '@/components/zentrix/primitives';
import { ADMIN_ROUTES } from '@/config/admin-nav-config';
import { UsageMetric, type PlanDto, type UsageDto } from '@/features/subscriptions/api/types';
import { USAGE_METRIC_LABEL } from '@/features/subscriptions/constants';
import { usageLevel, usageRatio } from '@/features/subscriptions/utils';
import { formatAmount } from '@/lib/format-number';
import { cn } from '@/lib/utils';
import { HealthLevel } from '../../../api/types';
import { formatDayMonth } from '../../../utils/format';
import { UNLIMITED_LABEL, USAGE_BAR_COLOR, USAGE_LEVEL_LABEL } from './plan-constants';

const PERCENT = 100;
const METRICS = Object.values(UsageMetric);

interface UsageRowProps {
  metric: UsageMetric;
  value: number;
  limit: number | null;
}

function UsageRow({ metric, value, limit }: UsageRowProps) {
  const level = usageLevel(value, limit);
  const pct = Math.round(usageRatio(value, limit) * PERCENT);
  const flag = USAGE_LEVEL_LABEL[level];
  return (
    <li className='border-z-line-soft flex flex-col gap-2 border-t py-3 first:border-t-0'>
      <div className='flex flex-wrap items-baseline justify-between gap-2 text-[13px]'>
        <span className='font-medium'>{USAGE_METRIC_LABEL[metric]}</span>
        <span className='num text-z-text2'>
          {formatAmount(value, 0)}
          <span className='text-z-muted'>
            {' / '}
            {limit === null ? UNLIMITED_LABEL : formatAmount(limit, 0)}
          </span>
          {limit !== null && <span className='text-z-muted ml-2 text-[12px]'>{pct}%</span>}
        </span>
      </div>
      {limit !== null && (
        <ZBar
          value={pct}
          color={USAGE_BAR_COLOR[level]}
          role='progressbar'
          aria-label={USAGE_METRIC_LABEL[metric]}
          aria-valuenow={Math.min(pct, PERCENT)}
          aria-valuemin={0}
          aria-valuemax={PERCENT}
        />
      )}
      {flag && <ZHealth level={level}>{flag}</ZHealth>}
    </li>
  );
}

export function UsageCard({ plan, usage }: { plan: PlanDto; usage: UsageDto | null }) {
  const alerts = usage
    ? METRICS.filter((m) => usageLevel(usage.values[m], plan.limits[m]) !== HealthLevel.OK).length
    : 0;
  return (
    <ZCard aria-label='Usage kỳ này' className='h-full'>
      <ZCardHeader
        title={
          <>
            Usage kỳ này
            {usage && (
              <span className='text-z-muted ml-2 text-[12px] font-normal'>
                {formatDayMonth(usage.periodStart)} – {formatDayMonth(usage.periodEnd)}
                {alerts > 0 && ` · ${alerts} chỉ số cần chú ý`}
              </span>
            )}
          </>
        }
        action={
          <Link
            href={ADMIN_ROUTES.usage}
            className={cn(zText.link, 'inline-flex items-center gap-1 text-[13px] font-medium')}
          >
            Usage tất cả sàn <Icons.zChevronRight size={14} />
          </Link>
        }
      />
      <ZCardBody>
        {usage ? (
          <ul className='m-0 list-none p-0'>
            {METRICS.map((m) => (
              <UsageRow key={m} metric={m} value={usage.values[m]} limit={plan.limits[m]} />
            ))}
          </ul>
        ) : (
          <p className='text-z-muted m-0 text-[13px]'>Chưa có số liệu usage cho kỳ này.</p>
        )}
      </ZCardBody>
    </ZCard>
  );
}
