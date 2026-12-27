'use client';

import * as React from 'react';
import {
  ZBarList,
  ZCard,
  ZCardBody,
  ZCardHeader,
  ZSegmented,
  ZTenantMark,
  zTouchText,
  type ZBarListItem
} from '@/components/zentrix/primitives';
import { formatCount } from '@/features/plans/utils';
import { UsageMetric } from '@/features/subscriptions/api/types';
import { USAGE_METRIC_LABEL } from '@/features/subscriptions/constants';
import { HealthLevel } from '@/features/tenants/api/types';
import { BREAKDOWN_LABEL } from '../constants';
import { cn } from '@/lib/utils';
import type { TenantUsageRow } from '../types';
import { formatRatio, limitAlerts } from '../utils';

const ALERT_LIMIT = 6;

const BREAKDOWN_OPTIONS = (Object.keys(BREAKDOWN_LABEL) as UsageMetric[]).map((m) => ({
  value: m,
  label: BREAKDOWN_LABEL[m]
}));

const RATIO_TONE: Partial<Record<HealthLevel, string>> = {
  [HealthLevel.WARN]: 'text-z-warn-text',
  [HealthLevel.DOWN]: 'text-z-down-text'
};

const mark = (row: TenantUsageRow) =>
  row.tenant && (
    <ZTenantMark
      initial={row.tenant.initial}
      tone={row.tenant.markTone}
      className='size-5 rounded-md text-[10px]'
    />
  );

function Empty({ children }: { children: React.ReactNode }) {
  return <p className='text-z-muted py-6 text-center text-[13px]'>{children}</p>;
}

// Per-tenant totals for one metric
function MetricByTenantCard({ rows }: { rows: TenantUsageRow[] }) {
  const [metric, setMetric] = React.useState<UsageMetric>(UsageMetric.TRADES);
  const items: ZBarListItem[] = rows
    .map((row) => ({ row, value: row.metrics.find((m) => m.metric === metric)?.value ?? 0 }))
    .filter((r) => r.value > 0)
    .toSorted((a, b) => b.value - a.value)
    .map(({ row, value }) => ({
      key: row.code,
      label: row.tenant?.name ?? row.code,
      value,
      display: formatCount(value),
      icon: mark(row)
    }));
  return (
    <ZCard span={7} aria-label='Chỉ số theo sàn'>
      <ZCardHeader
        title={`${USAGE_METRIC_LABEL[metric]} theo sàn`}
        action={
          <ZSegmented
            ariaLabel='Chỉ số theo sàn'
            value={metric}
            onValueChange={setMetric}
            options={BREAKDOWN_OPTIONS}
            size='xs'
            className='max-w-full overflow-x-auto'
          />
        }
      />
      <ZCardBody>
        {items.length ? (
          <ZBarList items={items} />
        ) : (
          <Empty>Chưa có số liệu trong tháng này.</Empty>
        )}
      </ZCardBody>
    </ZCard>
  );
}

// Tenant metrics closest to their plan limit
function NearLimitCard({
  rows,
  onSelect
}: {
  rows: TenantUsageRow[];
  onSelect: (code: string) => void;
}) {
  const alerts = limitAlerts(rows).slice(0, ALERT_LIMIT);
  const items: ZBarListItem[] = alerts.map(({ row, usage }) => ({
    key: `${row.code}-${usage.metric}`,
    label: (
      <button
        type='button'
        onClick={() => onSelect(row.code)}
        className={cn('text-z-fg cursor-pointer border-0 bg-transparent p-0 text-left', zTouchText)}
      >
        {row.tenant?.name ?? row.code}
        <span className='text-z-muted'> · {USAGE_METRIC_LABEL[usage.metric]}</span>
      </button>
    ),
    value: Math.min(usage.ratio, 1) * 100,
    display: <span className={RATIO_TONE[usage.level]}>{formatRatio(usage.ratio)}</span>,
    icon: mark(row)
  }));
  return (
    <ZCard span={5} aria-label='Gần hạn mức'>
      <ZCardHeader title='Gần hạn mức' />
      <ZCardBody>
        {items.length ? (
          <ZBarList items={items} />
        ) : (
          <Empty>Chưa có sàn nào chạm ngưỡng cảnh báo.</Empty>
        )}
      </ZCardBody>
    </ZCard>
  );
}

export function UsageBreakdown({
  rows,
  onSelect
}: {
  rows: TenantUsageRow[];
  onSelect: (code: string) => void;
}) {
  return (
    <>
      <MetricByTenantCard rows={rows} />
      <NearLimitCard rows={rows} onSelect={onSelect} />
    </>
  );
}
