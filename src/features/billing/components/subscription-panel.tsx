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
  ZTenantMark,
  zText
} from '@/components/zentrix/primitives';
import { ZSelect } from '@/components/zentrix/z-select';
import type { PlanDto, SubscriptionDto } from '@/features/subscriptions/api/types';
import type { TenantDto } from '@/features/tenants/api/types';
import { tenantDetailHref } from '@/features/tenants/routes';
import { ALL_TENANTS, useTenantScope } from '@/features/tenants/tenant-scope';
import { tenantPlanMap } from '@/features/tenants/utils/plan';
import { formatAmount, formatPercent } from '@/lib/format-number';
import { cn } from '@/lib/utils';
import type { PaymentMethodDto } from '../api/types';
import { BILLING_CYCLE_LABEL, EMPTY_CELL, MONEY_UNIT, PAYMENT_METHOD_META } from '../constants';
import { notifySample } from '../invoice-actions';
import { PlanPill } from './plan-pill';
import { daysBetween, formatDate, monthlyPriceOf } from '../utils';

interface SubscriptionPanelProps {
  subscriptions: SubscriptionDto[];
  plans: PlanDto[];
  tenantByCode: Map<string, TenantDto>;
  paymentMethods: Record<string, PaymentMethodDto>;
  asOf: string;
}

function renewalText(sub: SubscriptionDto, asOf: string): string {
  if (sub.trialEndsAt) {
    return `Hết dùng thử ${formatDate(sub.trialEndsAt)} · còn ${daysBetween(asOf, sub.trialEndsAt)} ngày`;
  }
  return formatDate(sub.currentPeriodEnd);
}

function PaymentMethod({ method }: { method?: PaymentMethodDto }) {
  const meta = method && PAYMENT_METHOD_META[method.kind];
  const Icon = Icons[meta?.icon ?? 'creditCard'];
  return (
    <div className='border-z-line-soft bg-z-sunken mt-3 flex items-center gap-3 rounded-xl border px-3.5 py-3'>
      <Icon className='text-z-muted size-5 shrink-0' aria-hidden='true' />
      <span className='min-w-0 flex-1'>
        <span className='block text-[13px] font-semibold'>{method?.label ?? EMPTY_CELL}</span>
        {method?.detail && <span className='text-z-muted text-[11px]'>{method.detail}</span>}
      </span>
      <ZButton size='sm' onClick={() => notifySample('phương thức thanh toán chưa lưu')}>
        Cập nhật
      </ZButton>
    </div>
  );
}

export function SubscriptionPanel(props: SubscriptionPanelProps) {
  const { subscriptions, plans, tenantByCode, paymentMethods, asOf } = props;
  const { scope } = useTenantScope();
  const [picked, setPicked] = React.useState(subscriptions[0]?.tenantCode ?? '');
  const code = scope === ALL_TENANTS ? picked : scope;
  const planMap = React.useMemo(() => tenantPlanMap(plans, subscriptions), [plans, subscriptions]);
  const info = planMap[code];
  const tenant = tenantByCode.get(code);
  const options = subscriptions.map((s) => ({
    value: s.tenantCode,
    label: tenantByCode.get(s.tenantCode)?.name ?? s.tenantCode
  }));

  return (
    <ZCard span={4} aria-label='Gói của sàn'>
      <ZCardHeader
        title='Gói của sàn'
        action={
          scope === ALL_TENANTS && (
            <ZSelect
              size='sm'
              value={picked}
              onValueChange={setPicked}
              options={options}
              ariaLabel='Chọn sàn'
              className='w-[180px]'
            />
          )
        }
      />
      <ZCardBody>
        {info && tenant ? (
          <>
            <div className='mb-2 flex items-center gap-3'>
              <ZTenantMark initial={tenant.initial} tone={tenant.markTone} size='md' />
              <span className='min-w-0 flex-1'>
                <Link
                  href={tenantDetailHref(code)}
                  className='text-z-fg block truncate font-semibold'
                >
                  {tenant.name}
                </Link>
                <span className={cn(zText.mono, 'text-z-muted')}>{tenant.domain}</span>
              </span>
              <PlanPill info={info} />
            </div>
            <div className='text-[13px]'>
              <ZKv
                label='Giá'
                value={`${formatAmount(monthlyPriceOf(info.subscription, info.plan))} ${MONEY_UNIT} / tháng${info.subscription.customPriceUsd ? ' · thoả thuận' : ''}`}
              />
              <ZKv label='Chu kỳ' value={BILLING_CYCLE_LABEL[info.subscription.cycle]} />
              <ZKv label='Gia hạn tiếp theo' value={renewalText(info.subscription, asOf)} />
              <ZKv label='Chia sẻ doanh thu' value={formatPercent(info.plan.revenueSharePct)} />
              <ZKv label='Ghế vận hành' value={info.subscription.seats} />
            </div>
            <PaymentMethod method={paymentMethods[code]} />
          </>
        ) : (
          <p className='text-z-muted py-6 text-center text-[13px]'>Sàn này chưa có gói dịch vụ.</p>
        )}
      </ZCardBody>
    </ZCard>
  );
}
