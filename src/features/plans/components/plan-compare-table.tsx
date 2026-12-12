import * as React from 'react';
import { ZCard, ZCardHeader, ZTable, ZTd, ZTh } from '@/components/zentrix/primitives';
import { PLAN_FEATURE_LABEL, USAGE_METRIC_LABEL } from '@/features/subscriptions/constants';
import type { PlanDto } from '@/features/subscriptions/api/types';
import { formatPercent } from '@/lib/format-number';
import { FEATURE_ORDER, METRIC_ORDER } from '../constants';
import { formatLimit, formatUsd } from '../utils';
import { FeatureMark } from './feature-mark';

interface CompareRow {
  key: string;
  label: string;
  render: (plan: PlanDto) => React.ReactNode;
}

interface CompareGroup {
  title: string;
  rows: CompareRow[];
}

const COMPARE_GROUPS: CompareGroup[] = [
  {
    title: 'Giá',
    rows: [
      { key: 'price', label: 'Giá / tháng', render: (p) => formatUsd(p.monthlyPriceUsd) },
      { key: 'share', label: 'Chia sẻ doanh thu', render: (p) => formatPercent(p.revenueSharePct) }
    ]
  },
  {
    title: 'Giới hạn',
    rows: METRIC_ORDER.map((metric) => ({
      key: metric,
      label: USAGE_METRIC_LABEL[metric],
      render: (p) => formatLimit(p.limits[metric])
    }))
  },
  {
    title: 'Tính năng',
    rows: FEATURE_ORDER.map((feature) => ({
      key: feature,
      label: PLAN_FEATURE_LABEL[feature],
      render: (p) => <FeatureMark on={p.features.includes(feature)} />
    }))
  }
];

export function PlanCompareTable({ plans }: { plans: PlanDto[] }) {
  return (
    <ZCard aria-label='So sánh các gói'>
      <ZCardHeader title='So sánh gói' />
      <ZTable wrapperClassName='mt-3 pb-2'>
        <thead>
          <tr>
            <ZTh>Hạng mục</ZTh>
            {plans.map((plan) => (
              <ZTh key={plan.id} align='right'>
                {plan.name}
              </ZTh>
            ))}
          </tr>
        </thead>
        {COMPARE_GROUPS.map((group) => (
          <tbody key={group.title}>
            <tr>
              <ZTd
                colSpan={plans.length + 1}
                className='text-z-muted border-z-line pt-4 pb-1.5 text-[12px] font-semibold'
              >
                {group.title}
              </ZTd>
            </tr>
            {group.rows.map((row) => (
              <tr key={row.key}>
                <ZTd className='text-z-text2'>{row.label}</ZTd>
                {plans.map((plan) => (
                  <ZTd key={plan.id} align='right'>
                    {row.render(plan)}
                  </ZTd>
                ))}
              </tr>
            ))}
          </tbody>
        ))}
      </ZTable>
    </ZCard>
  );
}
