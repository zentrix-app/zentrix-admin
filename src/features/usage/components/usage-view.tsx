'use client';

import { Icons } from '@/components/icons';
import PageContainer from '@/components/layout/page-container';
import { KpiTableSkeleton } from '@/components/layout/page-skeletons';
import { ZButton, ZCard, ZCardBody, ZGrid, ZSegmented } from '@/components/zentrix/primitives';
import { ZSelect } from '@/components/zentrix/z-select';
import { CardHeading } from '@/features/plans/components/card-heading';
import { LIMITS_NOTE, METRIC_ORDER } from '@/features/plans/constants';
import {
  USAGE_CRITICAL_RATIO,
  USAGE_METRIC_LABEL,
  USAGE_WARN_RATIO
} from '@/features/subscriptions/constants';
import { PanelError } from '@/features/tenants/components/detail/panel-error';
import { apiErrorMessage } from '@/lib/api-error';
import { downloadCsv } from '@/lib/csv';
import { monthLabel } from '@/lib/report-day';
import { USAGE_FILTER_LABEL, USAGE_FILTER_ORDER, USAGE_LEVEL_LABEL } from '../constants';
import { UsageFilter, type TenantUsageRow, type UsageSummary } from '../types';
import { useUsageData } from '../use-usage-data';
import { formatRatio } from '../utils';
import { UsageBreakdown } from './usage-breakdown';
import { UsageDetailSheet } from './usage-detail-sheet';
import { UsageKpis } from './usage-kpis';
import { UsageTable } from './usage-table';

const THRESHOLD_HINT = `Cảnh báo từ ${formatRatio(USAGE_WARN_RATIO)}, hết hạn mức từ ${formatRatio(USAGE_CRITICAL_RATIO)}. ${LIMITS_NOTE}`;

const CSV_HEADER = [
  'Sàn',
  'Gói',
  ...METRIC_ORDER.flatMap((m) => [USAGE_METRIC_LABEL[m], `${USAGE_METRIC_LABEL[m]} (hạn mức)`]),
  'Mức'
];

function exportUsage(rows: TenantUsageRow[], month: string) {
  const data = rows.map((r) => [
    r.tenant?.name ?? r.code,
    r.plan?.name ?? '',
    ...r.metrics.flatMap((m) => [m.value, m.limit ?? '']),
    USAGE_LEVEL_LABEL[r.level] ?? ''
  ]);
  downloadCsv(`zentrix-muc-su-dung-${month}.csv`, CSV_HEADER, data);
}

const FILTER_COUNT: Record<UsageFilter, (s: UsageSummary, total: number) => number> = {
  [UsageFilter.ALL]: (_, total) => total,
  [UsageFilter.NEAR]: (s) => s.nearCount,
  [UsageFilter.OVER]: (s) => s.overCount
};

export function UsageView() {
  const data = useUsageData();
  const filterOptions = USAGE_FILTER_ORDER.map((f) => ({
    value: f,
    label: `${USAGE_FILTER_LABEL[f]} (${FILTER_COUNT[f](data.summary, data.scopedRows.length)})`
  }));

  return (
    <PageContainer
      isLoading={data.isLoading}
      customSkeleton={<KpiTableSkeleton />}
      pageEyebrow={`${data.scopeLabel} · tháng ${monthLabel(data.month).slice(1)}`}
      pageTitle='Mức sử dụng'
      pageHeaderAction={
        <>
          <ZSelect
            ariaLabel='Tháng'
            value={data.month}
            onValueChange={data.setMonth}
            options={data.months.map((m) => ({
              value: m,
              label: `Tháng ${monthLabel(m).slice(1)}`
            }))}
            className='w-[184px]'
          />
          <ZButton onClick={() => exportUsage(data.rows, data.month)} disabled={!data.rows.length}>
            <Icons.download aria-hidden='true' /> Xuất CSV
          </ZButton>
        </>
      }
    >
      {data.error ? (
        <ZCard>
          <ZCardBody>
            <PanelError
              title='Không tải được mức sử dụng'
              detail={apiErrorMessage(data.error, 'Có lỗi khi tải dữ liệu')}
              onRetry={() => void data.refetch()}
              retrying={data.isFetching}
            />
          </ZCardBody>
        </ZCard>
      ) : (
        <ZGrid className='max-[760px]:gap-3.5'>
          <ZCard span={12} aria-label='Mức sử dụng theo sàn'>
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
      )}
      <UsageDetailSheet row={data.selected} onClose={() => data.select(null)} />
    </PageContainer>
  );
}
