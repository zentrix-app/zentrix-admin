'use client';

import * as React from 'react';
import {
  ZBarList,
  ZCard,
  ZCardBody,
  ZCardHeader,
  ZSegmented,
  ZTenantMark,
  type ZBarListItem
} from '@/components/zentrix/primitives';
import type { TenantDto } from '@/features/tenants/api/types';
import { tenantDetailHref } from '@/features/tenants/routes';
import { inScope, useTenantScope } from '@/features/tenants/tenant-scope';
import { formatAmount } from '@/lib/format-number';
import type { BillingOverviewDto } from '../api/types';
import type { BillingMetrics } from '../metrics';
import { monthLabel } from '../utils';

enum MrrPart {
  PLAN = 'PLAN',
  SHARE = 'SHARE'
}

const PART_LABEL: Record<MrrPart, string> = {
  [MrrPart.PLAN]: 'Phí gói',
  [MrrPart.SHARE]: 'Chia sẻ doanh thu'
};

interface MrrBreakdownCardProps {
  metrics: BillingMetrics;
  overview: BillingOverviewDto;
  tenantByCode: Map<string, TenantDto>;
}

// Current-month MRR per tenant, split by plan fee or revenue share
export function MrrBreakdownCard({ metrics, overview, tenantByCode }: MrrBreakdownCardProps) {
  const { scope } = useTenantScope();
  const [part, setPart] = React.useState<MrrPart>(MrrPart.PLAN);
  const month = overview.months[overview.months.length - 1] ?? '';

  const totals: Record<MrrPart, [string, number][]> = {
    [MrrPart.PLAN]: Object.entries(metrics.tenantMrr),
    [MrrPart.SHARE]: overview.revenueShare
      .filter((r) => r.month === month)
      .map((r) => [r.tenantCode, r.amountUsd])
  };

  const items: ZBarListItem[] = totals[part]
    .filter(([code, value]) => value > 0 && inScope(scope, code))
    .toSorted((a, b) => b[1] - a[1])
    .map(([code, value]) => {
      const tenant = tenantByCode.get(code);
      return {
        key: code,
        label: tenant?.name ?? code,
        value,
        display: formatAmount(value),
        href: tenantDetailHref(code),
        icon: tenant && (
          <ZTenantMark
            initial={tenant.initial}
            tone={tenant.markTone}
            size='sm'
            className='size-5 rounded-md text-[10px]'
          />
        )
      };
    });

  return (
    <ZCard span={8} aria-label='MRR theo sàn'>
      <ZCardHeader
        title={`MRR theo sàn · ${monthLabel(month)}`}
        action={
          <ZSegmented
            ariaLabel='Thành phần MRR'
            value={part}
            onValueChange={setPart}
            size='xs'
            options={Object.values(MrrPart).map((p) => ({ value: p, label: PART_LABEL[p] }))}
          />
        }
      />
      <ZCardBody>
        <div className='text-z-muted mb-1 flex justify-between px-2 text-[12px]'>
          <span>Sàn</span>
          <span>USD / tháng</span>
        </div>
        {items.length ? (
          <ZBarList items={items} />
        ) : (
          <p className='text-z-muted py-6 text-center text-[13px]'>Chưa có doanh thu trong kỳ.</p>
        )}
      </ZCardBody>
    </ZCard>
  );
}
