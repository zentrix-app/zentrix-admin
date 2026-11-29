import { ZKv } from '@/components/zentrix/primitives';
import { PLAN_FEATURE_LABEL, USAGE_METRIC_LABEL } from '@/features/subscriptions/constants';
import type { PlanDto } from '@/features/subscriptions/api/types';
import { cn } from '@/lib/utils';
import { FEATURE_ORDER, METRIC_ORDER } from '../constants';
import { formatLimit } from '../utils';
import { FeatureMark } from './feature-mark';

const SECTION_TITLE = 'text-z-muted m-0 mb-1 text-[12px] font-semibold';

export function PlanLimitList({ plan }: { plan: PlanDto }) {
  return (
    <div>
      <h3 className={SECTION_TITLE}>Giới hạn</h3>
      <div className='text-[13px]'>
        {METRIC_ORDER.map((metric) => {
          const limit = plan.limits[metric];
          return (
            <ZKv
              key={metric}
              label={USAGE_METRIC_LABEL[metric]}
              value={
                <span className={cn(limit === null ? 'text-z-muted' : 'font-semibold')}>
                  {formatLimit(limit)}
                </span>
              }
            />
          );
        })}
      </div>
    </div>
  );
}

export function PlanFeatureList({ plan }: { plan: PlanDto }) {
  const included = new Set(plan.features);
  return (
    <div>
      <h3 className={SECTION_TITLE}>Tính năng</h3>
      <ul className='m-0 flex list-none flex-col gap-1.5 p-0 text-[13px]'>
        {FEATURE_ORDER.map((feature) => {
          const on = included.has(feature);
          return (
            <li
              key={feature}
              className={cn('flex items-center gap-2.5', on ? 'text-z-fg' : 'text-z-muted')}
            >
              <FeatureMark on={on} />
              {PLAN_FEATURE_LABEL[feature]}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
