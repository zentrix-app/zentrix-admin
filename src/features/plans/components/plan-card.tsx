import { Icons } from '@/components/icons';
import { ZButton, ZCard, ZCardBody, ZKv, ZPill, zText } from '@/components/zentrix/primitives';
import type { PlanDto } from '@/features/subscriptions/api/types';
import { formatPercent } from '@/lib/format-number';
import { PLAN_TIER_LABEL, PLAN_TIER_TONE, PRICE_PERIOD_LABEL } from '../constants';
import { formatCount, formatUsd, type PlanStats } from '../utils';
import { PlanFeatureList, PlanLimitList } from './plan-card-sections';

interface PlanCardProps {
  plan: PlanDto;
  stats: PlanStats;
  onEdit: (plan: PlanDto) => void;
}

// Value with an optional muted qualifier, for ZKv rows
function StatValue({ value, hint }: { value: string; hint?: string }) {
  return (
    <span className='text-right font-semibold'>
      {hint && <span className='text-z-muted mr-1.5 text-[12px] font-normal'>{hint}</span>}
      {value}
    </span>
  );
}

export function PlanCard({ plan, stats, onEdit }: PlanCardProps) {
  const titleId = `plan-title-${plan.id}`;
  const trialing = stats.tenantCount - stats.billableCount;
  return (
    <ZCard aria-labelledby={titleId}>
      <div className='flex items-start justify-between gap-3 px-6 pt-5 max-[760px]:px-4 max-[760px]:pt-4'>
        <div className='min-w-0'>
          <div className='flex flex-wrap items-center gap-2'>
            <h2 id={titleId} className='m-0 text-[15px] font-semibold'>
              {plan.name}
            </h2>
            <ZPill tone={PLAN_TIER_TONE[plan.tier]}>{PLAN_TIER_LABEL[plan.tier]}</ZPill>
            {!plan.isPublic && <ZPill tone='warn'>Nháp</ZPill>}
          </div>
          {plan.description && (
            <p className='text-z-muted m-0 mt-1 text-[12px]'>{plan.description}</p>
          )}
        </div>
        <ZButton size='sm' onClick={() => onEdit(plan)} aria-label={`Sửa gói ${plan.name}`}>
          <Icons.edit aria-hidden='true' /> Sửa
        </ZButton>
      </div>
      <ZCardBody className='gap-5'>
        <div>
          <span className={zText.mid}>{formatUsd(plan.monthlyPriceUsd)}</span>{' '}
          <span className={zText.unit}>{PRICE_PERIOD_LABEL}</span>
          <div className='text-z-muted mt-0.5 text-[12px]'>
            + {formatPercent(plan.revenueSharePct)} chia sẻ doanh thu trên hoa hồng xử lý
          </div>
        </div>
        <div className='text-[13px]'>
          <ZKv
            label='Sàn đang dùng'
            value={
              <StatValue
                value={formatCount(stats.tenantCount)}
                hint={trialing > 0 ? `${trialing} chưa tính phí` : undefined}
              />
            }
          />
          <ZKv
            label='MRR'
            value={<StatValue value={formatUsd(stats.mrrUsd)} hint='giá thoả thuận nếu có' />}
          />
        </div>
        <PlanLimitList plan={plan} />
        <div className='border-z-line-soft border-t pt-4'>
          <PlanFeatureList plan={plan} />
        </div>
      </ZCardBody>
    </ZCard>
  );
}
