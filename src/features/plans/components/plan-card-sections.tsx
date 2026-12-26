import { ZKv } from '@/components/zentrix/primitives';
import type { PlanDto } from '@/features/subscriptions/api/types';
import { USAGE_METRIC_LABEL } from '@/features/subscriptions/constants';
import { cn } from '@/lib/utils';
import { METRIC_ORDER } from '../constants';
import { formatLimit } from '../utils';

const SECTION_TITLE = 'text-z-muted m-0 mb-1 text-[12px] font-semibold';

export function PlanLimitList({ plan }: { plan: PlanDto }) {
  return (
    <div>
      <h3 className={SECTION_TITLE}>Hạn mức</h3>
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
