import Link from 'next/link';
import { Icons } from '@/components/icons';
import { ZCard, ZPill, ZTenantMark } from '@/components/zentrix/primitives';
import type { PlanDto, SubscriptionDto } from '@/features/subscriptions/api/types';
import { SUBSCRIPTION_STATUS_META } from '@/features/subscriptions/constants';
import type { TenantDto } from '@/features/tenants/api/types';
import { tenantDetailHref } from '@/features/tenants/routes';
import { PLAN_TIER_TONE, PRICE_PERIOD_LABEL } from '../constants';
import { formatUsd, monthlyPriceUsd } from '../utils';
import { CardHeading } from './card-heading';

interface PlanTenantsCardProps {
  subscriptions: SubscriptionDto[];
  planById: Map<string, PlanDto>;
  tenantByCode: Map<string, TenantDto>;
}

export function PlanTenantsCard({ subscriptions, planById, tenantByCode }: PlanTenantsCardProps) {
  return (
    <ZCard aria-label='Sàn theo gói'>
      <CardHeading title='Sàn theo gói' subtitle={`${subscriptions.length} sàn có thuê bao`} />
      <div className='pt-3 pb-2'>
        {subscriptions.length === 0 ? (
          <p className='text-z-muted m-0 px-6 py-6 text-center text-[13px]'>
            Chưa có sàn nào đăng ký gói
          </p>
        ) : (
          <ul className='m-0 list-none p-0'>
            {subscriptions.map((sub) => {
              const tenant = tenantByCode.get(sub.tenantCode);
              const plan = planById.get(sub.planId);
              const status = SUBSCRIPTION_STATUS_META[sub.status];
              return (
                <li key={sub.tenantCode} className='border-z-line-soft border-t first:border-t-0'>
                  <Link
                    href={tenantDetailHref(sub.tenantCode)}
                    className='hover:bg-z-hover text-z-fg flex items-center gap-3 px-6 py-3 max-[760px]:px-4'
                  >
                    <ZTenantMark initial={tenant?.initial ?? '?'} tone={tenant?.markTone} />
                    <span className='min-w-0 flex-1'>
                      <span className='block truncate text-[13px] font-semibold'>
                        {tenant?.name ?? sub.tenantCode}
                      </span>
                      <span className='mt-0.5 flex flex-wrap items-center gap-1.5'>
                        {plan && <ZPill tone={PLAN_TIER_TONE[plan.tier]}>{plan.name}</ZPill>}
                        <ZPill tone={status.tone} dot>
                          {status.label}
                        </ZPill>
                      </span>
                    </span>
                    {plan && (
                      <span className='num text-right text-[13px] font-semibold'>
                        {formatUsd(monthlyPriceUsd(sub, plan))}
                        <span className='text-z-muted block text-[11px] font-normal'>
                          {PRICE_PERIOD_LABEL}
                        </span>
                      </span>
                    )}
                    <Icons.zChevronRight
                      size={14}
                      className='text-z-muted shrink-0'
                      aria-hidden='true'
                    />
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </ZCard>
  );
}
