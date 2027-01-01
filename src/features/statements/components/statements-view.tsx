'use client';

import * as React from 'react';
import { Icons } from '@/components/icons';
import PageContainer from '@/components/layout/page-container';
import { ListDetailSkeleton } from '@/components/layout/page-skeletons';
import { ZDetailPane } from '@/components/zentrix/detail-pane';
import { ZPagination, useClientPagination } from '@/components/zentrix/pagination';
import { ZButton, ZCard, ZCardHeader, ZGrid } from '@/components/zentrix/primitives';
import { LoadErrorCard } from '@/components/zentrix/load-error';
import { Capability } from '@/features/team/capabilities';
import { useCurrentAdmin } from '@/features/team/hooks/use-current-admin';
import { TenantsLoadNote } from '@/features/tenants/components/shared/tenants-load-note';
import { useScopedTenant } from '@/features/tenants/hooks/use-scoped-tenant';
import { ALL_TENANTS, inScope } from '@/features/tenants/tenant-scope';
import { StatStrip } from '@/components/zentrix/stat-strip';
import { useCloseMissing, useDetailParam } from '@/hooks/use-detail-param';
import { useIsStacked } from '@/hooks/use-mobile';
import { useNow } from '@/hooks/use-now';
import { hasFailed } from '@/lib/query-group';
import { isTruncated } from '@/lib/services/fetch-all';
import { useStatements, useStatementSchedule } from '../api/queries';
import type { StatementRow } from '../types';
import { STATEMENT_PARAM } from '../constants';
import { exportStatementsCsv } from '../lib/export';
import { formatStatementDate, pullScheduleNote } from '../lib/format';
import { brokerCodeOf } from '../lib/broker-code';
import { buildStatementStats } from '../lib/stats';
import { StatementDetail } from './statement-detail';
import { StatementTable } from './statement-table';
import { SubmissionsCard } from './submissions-card';
import { SubmitStatementAction } from './submit-statement-action';
import { UploadStatementButton } from './upload-statement-button';
import { UploadStatementDialog } from './upload-statement-dialog';

const ALL_TENANTS_LABEL = 'Tất cả sàn';
const LIST_NOTE = 'Kết quả xử lý sao kê từ broker-svc';
const EMPTY_ROWS: StatementRow[] = [];

export function StatementsView() {
  const now = useNow();
  const { can } = useCurrentAdmin();
  const canReview = can(Capability.REVIEW_SUBMISSION);
  const { scope, tenantsQuery, tenants, byCode, tenant: scopedTenant } = useScopedTenant();
  const query = useStatements();
  const pullHourUtc = useStatementSchedule().data?.pull_hour_utc;
  const { data, isLoading } = query;
  const statements = data?.items ?? EMPTY_ROWS;
  const listNote = isTruncated(data)
    ? `${LIST_NOTE} · ${statements.length}/${data?.total} sao kê mới nhất`
    : LIST_NOTE;
  const detail = useDetailParam(STATEMENT_PARAM, useIsStacked());
  const [uploadOpen, setUploadOpen] = React.useState(false);

  const singleTenant = scope !== ALL_TENANTS;
  const rows = React.useMemo(
    () =>
      statements
        .filter((row) => inScope(scope, row.tenantCode))
        .toSorted((a, b) => b.date.localeCompare(a.date)),
    [statements, scope]
  );
  const { pagedItems, pagination, setPage } = useClientPagination(rows, 10, scope);
  const rowById = React.useMemo(() => new Map(rows.map((row) => [row.id, row])), [rows]);
  const picked = detail.id ? rowById.get(detail.id) : undefined;
  const active = picked ?? rows[0];
  useCloseMissing(detail, !!data, !!picked);
  const activeTenant = active ? byCode.get(active.tenantCode) : undefined;

  return (
    <PageContainer
      isLoading={isLoading}
      customSkeleton={<ListDetailSkeleton hasKpis />}
      pageEyebrow={[
        scopedTenant?.name ?? ALL_TENANTS_LABEL,
        ...(pullHourUtc === undefined ? [] : [pullScheduleNote(now, pullHourUtc)])
      ].join(' · ')}
      pageTitle='Sao kê'
      pageHeaderAction={
        <>
          <SubmitStatementAction tenants={tenants} defaultTenantId={scopedTenant?.id} />
          <UploadStatementButton
            onClick={() => setUploadOpen(true)}
            disabled={tenants.length === 0}
          />
          <ZButton
            onClick={() => exportStatementsCsv(rows, byCode, scope)}
            disabled={rows.length === 0}
          >
            <Icons.zDownload /> Xuất CSV theo ngày
          </ZButton>
        </>
      }
    >
      <TenantsLoadNote query={tenantsQuery} />
      {/* Without the tenants nobody knows whose submissions to ask for, and "none" would be a guess */}
      {tenantsQuery.data && (canReview || can(Capability.SUBMIT_STATEMENT)) && (
        <SubmissionsCard
          tenants={tenants.filter((t) => inScope(scope, t.code))}
          canReview={canReview}
        />
      )}
      {hasFailed(query) ? (
        <LoadErrorCard title='Không tải được danh sách sao kê' query={query} />
      ) : (
        <>
          <StatStrip
            ariaLabel='Số liệu'
            items={buildStatementStats(rows, singleTenant, now, pullHourUtc)}
          />
          <ZGrid>
            <ZCard span={active ? 8 : 12} aria-label='Sao kê đã nhận'>
              <ZCardHeader
                title='Sao kê đã nhận'
                action={<span className='text-z-muted text-[11px]'>{listNote}</span>}
              />
              <StatementTable
                rows={pagedItems}
                tenants={byCode}
                showTenant={!singleTenant}
                activeId={active?.id}
                onActivate={detail.open}
              />
              <ZPagination pagination={pagination} onPageChange={setPage} className='px-6' />
            </ZCard>
            {active && (
              <ZDetailPane
                open={!!picked}
                onClose={detail.close}
                title={`Sao kê ${formatStatementDate(active.date)}`}
              >
                <StatementDetail
                  key={active.id}
                  row={active}
                  brokerCode={activeTenant ? brokerCodeOf(activeTenant) : active.tenantCode}
                />
              </ZDetailPane>
            )}
          </ZGrid>
        </>
      )}
      <UploadStatementDialog
        key={`${scope}-${tenants.length}`}
        open={uploadOpen}
        onOpenChange={setUploadOpen}
        tenants={tenants}
        defaultTenantId={scopedTenant?.id}
      />
    </PageContainer>
  );
}
