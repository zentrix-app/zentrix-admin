'use client';

import { Icons } from '@/components/icons';
import PageContainer from '@/components/layout/page-container';
import { ZButton, ZCard, ZCardBody, ZSegmented } from '@/components/zentrix/primitives';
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
import { NO_PLAN_LABEL, USAGE_LEVEL_LABEL } from '../constants';
import type { TenantUsageRow } from '../types';
import { useUsageData } from '../use-usage-data';
import { formatRatio } from '../utils';
import { UsageDetailSheet } from './usage-detail-sheet';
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
    USAGE_LEVEL_LABEL[r.level] ?? NO_PLAN_LABEL
  ]);
  downloadCsv(`zentrix-muc-su-dung-${month}.csv`, CSV_HEADER, data);
}

export function UsageView() {
  const data = useUsageData();

  return (
    <PageContainer
      isLoading={data.isLoading}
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
        <ZCard aria-label='Mức sử dụng theo sàn'>
          <CardHeading
            title='Theo sàn'
            subtitle={THRESHOLD_HINT}
            action={
              <ZSegmented
                ariaLabel='Lọc theo mức sử dụng'
                value={data.filter}
                onValueChange={data.setFilter}
                options={data.filterOptions}
                size='xs'
              />
            }
          />
          <div className='mt-3 pb-2'>
            <UsageTable
              rows={data.rows}
              onSelect={data.select}
              sortBy={data.sortBy}
              onSort={data.setSortBy}
            />
          </div>
        </ZCard>
      )}
      <UsageDetailSheet row={data.selected} onClose={() => data.select(null)} />
    </PageContainer>
  );
}
