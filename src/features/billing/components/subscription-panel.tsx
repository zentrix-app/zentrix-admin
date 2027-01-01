'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  ZCard,
  ZCardBody,
  ZCardHeader,
  ZKv,
  ZTenantMark,
  zText
} from '@/components/zentrix/primitives';
import { ZSelect } from '@/components/zentrix/z-select';
import { ADMIN_ROUTES } from '@/config/admin-nav-config';
import { SubscriptionStatus, type SubscriptionDto } from '@/features/subscriptions/api/types';
import { BILLING_CYCLE_LABEL } from '@/features/subscriptions/constants';
import type { TenantDto } from '@/features/tenants/api/types';
import { tenantDetailHref } from '@/features/tenants/routes';
import { ALL_TENANTS, useTenantScope } from '@/features/tenants/tenant-scope';
import { formatAmount, formatPercent } from '@/lib/format-number';
import { formatReportDay } from '@/lib/report-day';
import { cn } from '@/lib/utils';
import { EMPTY_CELL, MONEY_UNIT } from '../constants';
import { PlanPill } from './plan-pill';

interface SubscriptionPanelProps {
  subscriptions: SubscriptionDto[];
  tenantByCode: Map<string, TenantDto>;
  span: 4 | 12;
}

function nextPeriod(sub: SubscriptionDto): { label: string; value: string } {
  if (sub.status === SubscriptionStatus.TRIALING && sub.trialEndsAt) {
    return { label: 'Hết dùng thử', value: formatReportDay(sub.trialEndsAt) };
  }
  const canceled = sub.status === SubscriptionStatus.CANCELED;
  return {
    label: 'Kỳ kế tiếp từ',
    value: canceled ? EMPTY_CELL : formatReportDay(sub.currentPeriodEnd)
  };
}

function Terms({ sub }: { sub: SubscriptionDto }) {
  const next = nextPeriod(sub);
  const negotiated = sub.customPriceUsd !== undefined ? ' · thoả thuận' : '';
  return (
    <div className='text-[13px]'>
      <ZKv
        label='Giá'
        value={`${formatAmount(sub.monthlyPriceUsd)} ${MONEY_UNIT} / tháng${negotiated}`}
      />
      <ZKv label='Chu kỳ' value={BILLING_CYCLE_LABEL[sub.cycle]} />
      <ZKv label={next.label} value={next.value} />
      <ZKv label='Chia sẻ doanh thu' value={formatPercent(sub.revenueSharePct)} />
    </div>
  );
}

export function SubscriptionPanel({ subscriptions, tenantByCode, span }: SubscriptionPanelProps) {
  const { scope } = useTenantScope();
  const [picked, setPicked] = React.useState('');
  const all = scope === ALL_TENANTS;
  const code = all ? picked || subscriptions[0]?.tenantCode : scope;
  const sub = subscriptions.find((s) => s.tenantCode === code);
  const tenant = sub && tenantByCode.get(sub.tenantCode);
  const options = subscriptions.map((s) => ({
    value: s.tenantCode,
    label: tenantByCode.get(s.tenantCode)?.name ?? s.tenantCode
  }));

  return (
    <ZCard span={span} aria-label='Gói của sàn'>
      <ZCardHeader
        title='Gói của sàn'
        action={
          all &&
          options.length > 1 && (
            <ZSelect
              size='sm'
              value={code ?? ''}
              onValueChange={setPicked}
              options={options}
              ariaLabel='Chọn sàn'
              className='w-[180px]'
            />
          )
        }
      />
      <ZCardBody>
        {sub ? (
          <>
            <div className='mb-2 flex items-center gap-3'>
              <ZTenantMark initial={tenant?.initial ?? '?'} tone={tenant?.markTone} size='md' />
              <Link
                href={tenantDetailHref(sub.tenantCode)}
                className='text-z-fg min-w-0 flex-1 pointer-coarse:py-0.5'
              >
                <span className='block truncate font-semibold'>
                  {tenant?.name ?? sub.tenantCode}
                </span>
                <span className={cn(zText.mono, 'text-z-muted block')}>{sub.tenantCode}</span>
              </Link>
              <PlanPill subscription={sub} />
            </div>
            <Terms sub={sub} />
          </>
        ) : (
          <p className='text-z-muted py-6 text-center text-[13px]'>
            {all ? 'Chưa có sàn nào có gói dịch vụ.' : 'Sàn này chưa có gói dịch vụ.'}{' '}
            <Link href={ADMIN_ROUTES.plans} className={zText.link}>
              Xem gói dịch vụ
            </Link>
          </p>
        )}
      </ZCardBody>
    </ZCard>
  );
}
