'use client';

import { Icons } from '@/components/icons';
import PageContainer from '@/components/layout/page-container';
import { ZButton, ZCard, ZGrid, ZSegmented } from '@/components/zentrix/primitives';
import { CardHeading } from '@/features/plans/components/card-heading';
import { downloadCsv } from '@/lib/csv';
import { METRIC_ORDER } from '@/features/plans/constants';
import {
  USAGE_CRITICAL_RATIO,
  USAGE_METRIC_LABEL,
  USAGE_WARN_RATIO
} from '@/features/subscriptions/constants';
import {
  USAGE_CSV_FILENAME,
  USAGE_FILTER_LABEL,
  USAGE_FILTER_ORDER,
  USAGE_LEVEL_LABEL
} from '../constants';
import { UsageFilter, type TenantUsageRow, type UsageSummary } from '../types';
import { useUsageData } from '../use-usage-data';
import { formatDay, formatRatio } from '../utils';
import { UsageBreakdown } from './usage-breakdown';
import { UsageDetailSheet } from './usage-detail-sheet';
import { UsageKpis } from './usage-kpis';
import { UsageTable } from './usage-table';

const THRESHOLD_HINT = `Cảnh báo từ ${formatRatio(USAGE_WARN_RATIO)} hạn mức, vượt từ ${formatRatio(USAGE_CRITICAL_RATIO)}`;

const CSV_HEADER = [
  'Sàn',
  'Gói',
  ...METRIC_ORDER.flatMap((m) => [USAGE_METRIC_LABEL[m], `${USAGE_METRIC_LABEL[m]} (hạn mức)`]),
  'Mức'
];

function exportUsage(rows: TenantUsageRow[]) {
  const data = rows.map((r) => [
    r.tenant?.name ?? r.code,
    r.plan?.name ?? '',
    ...r.metrics.flatMap((m) => [m.value, m.limit ?? '']),
    USAGE_LEVEL_LABEL[r.level] ?? ''
  ]);
  downloadCsv(USAGE_CSV_FILENAME, CSV_HEADER, data);
}

const FILTER_COUNT: Record<UsageFilter, (s: UsageSummary, total: number) => number> = {
  [UsageFilter.ALL]: (_, total) => total,
  [UsageFilter.NEAR]: (s) => s.nearCount,
  [UsageFilter.OVER]: (s) => s.overCount
};

export function UsageView() {
  const data = useUsageData();
  const periodLabel = data.period
    ? `Kỳ ${formatDay(data.period.start)} – ${formatDay(data.period.end)}`
    : 'Kỳ hiện tại';
  const filterOptions = USAGE_FILTER_ORDER.map((f) => ({
    value: f,
    label: `${USAGE_FILTER_LABEL[f]} (${FILTER_COUNT[f](data.summary, data.scopedRows.length)})`
  }));

  return (
    <PageContainer
      isLoading={data.isLoading}
      pageEyebrow={`${data.scopeLabel} · ${periodLabel}`}
      pageTitle='Usage & giới hạn'
      pageHeaderAction={
        <ZButton onClick={() => exportUsage(data.rows)} disabled={!data.rows.length}>
          <Icons.download aria-hidden='true' /> Xuất CSV
        </ZButton>
      }
    >
      <ZGrid className='max-[760px]:gap-3.5'>
        <ZCard span={12} aria-label='Usage theo sàn'>
          <UsageKpis
            summary={data.summary}
            value={data.kpi}
            onValueChange={data.setKpi}
            className='border-z-line border-b'
          />
          <CardHeading
            title='Theo sàn'
            subtitle={THRESHOLD_HINT}
            action={
              <ZSegmented
                ariaLabel='Lọc theo mức sử dụng'
                value={data.filter}
                onValueChange={data.setFilter}
                options={filterOptions}
                size='xs'
                className='max-w-full overflow-x-auto'
              />
            }
          />
          <div className='mt-3 pb-2'>
            <UsageTable rows={data.rows} onSelect={data.select} sortBy={data.sortMetric} />
          </div>
        </ZCard>
        <UsageBreakdown rows={data.scopedRows} onSelect={data.select} />
      </ZGrid>
      <UsageDetailSheet row={data.selected} onClose={() => data.select(null)} />
    </PageContainer>
  );
}
