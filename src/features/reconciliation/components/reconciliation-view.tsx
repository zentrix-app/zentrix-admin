'use client';

import * as React from 'react';
import { Icons } from '@/components/icons';
import PageContainer from '@/components/layout/page-container';
import { Skeleton } from '@/components/ui/skeleton';
import { LoadErrorCard } from '@/components/zentrix/load-error';
import { ZButton, ZCard, ZCardBody, zFieldClass } from '@/components/zentrix/primitives';
import { TenantsLoadNote } from '@/features/tenants/components/shared/tenants-load-note';
import { useScopedTenant } from '@/features/tenants/hooks/use-scoped-tenant';
import { hasFailed } from '@/lib/query-group';
import { isDay, utcYesterday } from '@/lib/utc-day';
import { cn } from '@/lib/utils';
import { useReconciliation } from '../api/queries';
import type { ReconciliationDto } from '../api/types';
import { PAGE_EYEBROW } from '../constants';
import { exportReconciliationCsv } from '../lib/export';
import { ReconciliationCard } from './reconciliation-card';

const NO_ROWS: ReconciliationDto[] = [];

// Brokers that need a look come first
const byProblem = (a: ReconciliationDto, b: ReconciliationDto) =>
  Number(a.ok) - Number(b.ok) || b.differenceCount - a.differenceCount;

export function ReconciliationView({ initialDate }: { initialDate?: string }) {
  const [date, setDate] = React.useState(() => initialDate ?? utcYesterday());
  const { tenantsQuery, byCode, tenant, tenantName, scopeKnown } = useScopedTenant();
  const query = useReconciliation(date, tenant?.id, scopeKnown);
  const rows = query.data ?? NO_ROWS;
  const sorted = React.useMemo(() => rows.toSorted(byProblem), [rows]);

  return (
    <PageContainer
      pageEyebrow={PAGE_EYEBROW}
      pageTitle='Đối chiếu sao kê'
      pageHeaderAction={
        <>
          <input
            type='date'
            aria-label='Ngày đối chiếu (UTC)'
            max={utcYesterday()}
            value={date}
            // A half-typed date is empty and would load nothing
            onChange={(e) => isDay(e.target.value) && setDate(e.target.value)}
            className={cn(zFieldClass, 'h-10 w-[160px] text-[13px]')}
          />
          <ZButton
            disabled={!rows.some((r) => r.differences.length)}
            onClick={() => exportReconciliationCsv(date, sorted, tenantName)}
          >
            <Icons.zDownload /> Xuất CSV dòng lệch
          </ZButton>
        </>
      }
    >
      <TenantsLoadNote query={tenantsQuery} />
      {hasFailed(query) && <LoadErrorCard title='Không tải được kết quả đối chiếu' query={query} />}
      {query.isLoading && <Skeleton className='h-64 w-full rounded-[20px]' />}
      {query.data && rows.length === 0 && (
        <ZCard>
          <ZCardBody className='text-z-muted items-center py-10 text-[13px]'>
            Không có sàn nào để đối chiếu trong ngày này.
          </ZCardBody>
        </ZCard>
      )}
      {sorted.map((row) => (
        <ReconciliationCard key={row.tenantId} row={row} tenant={byCode.get(row.tenantCode)} />
      ))}
    </PageContainer>
  );
}
