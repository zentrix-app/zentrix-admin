'use client';

import * as React from 'react';
import Link from 'next/link';
import { Icons } from '@/components/icons';
import {
  ZButton,
  ZCard,
  ZCardBody,
  ZCardHeader,
  ZKv,
  ZPill,
  zText
} from '@/components/zentrix/primitives';
import { ADMIN_ROUTES } from '@/config/admin-nav-config';
import type { PlanDto, SubscriptionDto } from '@/features/subscriptions/api/types';
import { PLAN_FEATURE_LABEL, SUBSCRIPTION_STATUS_META } from '@/features/subscriptions/constants';
import { formatPercent } from '@/lib/format-number';
import { formatDate } from '../../../utils/format';
import { ChangePlanDialog } from './change-plan-dialog';
import { CYCLE_LABEL, formatUsd, MONTHS_PER_CYCLE } from './plan-constants';

interface PlanCardProps {
  plan: PlanDto;
  subscription: SubscriptionDto;
  plans: PlanDto[];
  tenantName: string;
}

function PriceValue({ plan, subscription }: Pick<PlanCardProps, 'plan' | 'subscription'>) {
  const monthly = subscription.customPriceUsd ?? plan.monthlyPriceUsd;
  const months = MONTHS_PER_CYCLE[subscription.cycle];
  return (
    <span className='inline-flex flex-wrap items-baseline justify-end gap-x-2'>
      {subscription.customPriceUsd !== undefined && (
        <span className='text-z-muted text-[12px] line-through'>
          {formatUsd(plan.monthlyPriceUsd)}
        </span>
      )}
      <span className='font-semibold'>{formatUsd(monthly)} / tháng</span>
      {months > 1 && (
        <span className='text-z-muted text-[12px]'>{formatUsd(monthly * months)} / năm</span>
      )}
    </span>
  );
}

export function PlanCard({ plan, subscription, plans, tenantName }: PlanCardProps) {
  const [changeOpen, setChangeOpen] = React.useState(false);
  const status = SUBSCRIPTION_STATUS_META[subscription.status];
  const rows = [
    { label: 'Chu kỳ', value: CYCLE_LABEL[subscription.cycle] },
    { label: 'Giá', value: <PriceValue plan={plan} subscription={subscription} /> },
    { label: 'Phí trên hoa hồng', value: formatPercent(plan.revenueSharePct) },
    subscription.trialEndsAt
      ? { label: 'Hết dùng thử', value: formatDate(subscription.trialEndsAt) }
      : { label: 'Gia hạn', value: formatDate(subscription.currentPeriodEnd) },
    { label: 'Bắt đầu', value: formatDate(subscription.startedAt) },
    { label: 'Ghế vận hành', value: subscription.seats }
  ];

  return (
    <ZCard aria-label='Gói hiện tại' className='h-full'>
      <ZCardHeader
        title='Gói hiện tại'
        action={
          <ZButton size='sm' variant='primary' onClick={() => setChangeOpen(true)}>
            <Icons.refresh className='size-3.5' aria-hidden='true' /> Đổi gói
          </ZButton>
        }
      />
      <ZCardBody className='gap-4'>
        <div>
          <div className='flex flex-wrap items-center gap-2'>
            <span className={zText.mid}>{plan.name}</span>
            <ZPill tone={status.tone} dot>
              {status.label}
            </ZPill>
            {subscription.customPriceUsd !== undefined && <ZPill tone='pri'>Giá riêng</ZPill>}
          </div>
          <p className='text-z-muted m-0 mt-1 text-[13px]'>{plan.description}</p>
        </div>
        <div className='text-[13px]'>
          {rows.map((row) => (
            <ZKv key={row.label} label={row.label} value={row.value} />
          ))}
        </div>
        <div className='flex flex-wrap gap-1.5' aria-label='Tính năng trong gói'>
          {plan.features.map((f) => (
            <ZPill key={f}>{PLAN_FEATURE_LABEL[f]}</ZPill>
          ))}
        </div>
        <div className='mt-auto flex flex-wrap gap-2'>
          <ZButton asChild size='sm'>
            <Link href={ADMIN_ROUTES.billing}>
              <Icons.creditCard className='size-3.5' aria-hidden='true' /> Hoá đơn
            </Link>
          </ZButton>
          <ZButton asChild size='sm'>
            <Link href={ADMIN_ROUTES.usage}>
              <Icons.trendingUp className='size-3.5' aria-hidden='true' /> Usage & giới hạn
            </Link>
          </ZButton>
        </div>
      </ZCardBody>
      <ChangePlanDialog
        open={changeOpen}
        onOpenChange={setChangeOpen}
        plans={plans}
        currentPlanId={plan.id}
        tenantName={tenantName}
      />
    </ZCard>
  );
}
