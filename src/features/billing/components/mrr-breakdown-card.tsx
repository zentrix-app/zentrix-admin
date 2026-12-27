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
import { monthLabel } from '@/lib/report-day';
import type { BillingOverviewDto, MrrSegmentDto } from '../api/types';
import { measuredAt, mrrAt, sum } from '../utils';

enum MrrPart {
  PLAN = 'PLAN',
  SHARE = 'SHARE'
}

const PART_LABEL: Record<MrrPart, string> = {
  [MrrPart.PLAN]: 'Phí gói',
  [MrrPart.SHARE]: 'Chia sẻ doanh thu'
};

function feesByTenant(segments: MrrSegmentDto[], at: number): Map<string, number> {
  const byTenant = Map.groupBy(segments, (s) => s.tenantCode);
  return new Map([...byTenant].map(([code, own]) => [code, mrrAt(own, at)]));
}

// A rate change mid-month gives one tenant several shares
function sharesByTenant({ revenueShare }: BillingOverviewDto, month: string): Map<string, number> {
  const byTenant = Map.groupBy(
    revenueShare.filter((r) => r.month === month),
    (r) => r.tenantCode
  );
  return new Map([...byTenant].map(([code, own]) => [code, sum(own.map((r) => r.amountUsd))]));
}

interface MrrBreakdownCardProps {
  overview: BillingOverviewDto;
  tenantByCode: Map<string, TenantDto>;
}

// Current-month revenue per tenant, split by plan fee or revenue share
export function MrrBreakdownCard({ overview, tenantByCode }: MrrBreakdownCardProps) {
  const { scope } = useTenantScope();
  const [part, setPart] = React.useState<MrrPart>(MrrPart.PLAN);
  const month = overview.months.at(-1) ?? '';

  const totals: Record<MrrPart, [string, number][]> = {
    [MrrPart.PLAN]: [...feesByTenant(overview.segments, measuredAt(month, overview.asOf))],
    [MrrPart.SHARE]: [...sharesByTenant(overview, month)]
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
    <ZCard span={8} aria-label='Doanh thu theo sàn'>
      <ZCardHeader
        title={`Doanh thu theo sàn · ${monthLabel(month)}`}
        action={
          <ZSegmented
            ariaLabel='Thành phần doanh thu'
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
          <p className='text-z-muted py-6 text-center text-[13px]'>
            Chưa có doanh thu trong tháng này.
          </p>
        )}
      </ZCardBody>
    </ZCard>
  );
}
