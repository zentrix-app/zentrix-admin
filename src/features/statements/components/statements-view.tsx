'use client';

import * as React from 'react';
import { Icons } from '@/components/icons';
import PageContainer from '@/components/layout/page-container';
import { ZDetailPane } from '@/components/zentrix/detail-pane';
import { ZPagination, useClientPagination } from '@/components/zentrix/pagination';
import { ZButton, ZCard, ZCardHeader, ZGrid, ZSegmented } from '@/components/zentrix/primitives';
import { LoadErrorCard } from '@/components/zentrix/load-error';
import { Capability } from '@/features/team/capabilities';
import { useCurrentAdmin } from '@/features/team/hooks/use-current-admin';
import { TenantsLoadNote } from '@/features/tenants/components/shared/tenants-load-note';
import { useScopedTenant } from '@/features/tenants/hooks/use-scoped-tenant';
import { inScope } from '@/features/tenants/tenant-scope';
import { useCloseMissing, useDetailParam } from '@/hooks/use-detail-param';
import { useIsStacked } from '@/hooks/use-mobile';
import { useNow } from '@/hooks/use-now';
import { hasFailed } from '@/lib/query-group';
import { isTruncated } from '@/lib/services/fetch-all';
import { useStatements } from '../api/queries';
import type { StatementRow } from '../types';
import { STATEMENT_PARAM } from '../constants';
import { exportStatementsCsv } from '../lib/export';
import { ALL_STATEMENTS, statementFilterOptions, type StatementFilter } from '../lib/filters';
import { formatNextPull, formatStatementDate } from '../lib/format';
import { brokerCodeOf } from '../lib/broker-code';
import { StatementDetail } from './statement-detail';
import { StatementTable } from './statement-table';
import { SubmissionsCard } from './submissions-card';
import { SubmitStatementAction } from './submit-statement-action';
import { UploadStatementButton } from './upload-statement-button';
import { UploadStatementDialog } from './upload-statement-dialog';

const EMPTY_ROWS: StatementRow[] = [];

export function StatementsView() {
  const now = useNow();
  const { can } = useCurrentAdmin();
  const canReview = can(Capability.REVIEW_SUBMISSION);
  const {
    scope,
    tenantsQuery,
    tenants,
    byCode,
    tenant: scopedTenant,
    manyTenants
  } = useScopedTenant();
  const query = useStatements();
  const { data, isLoading } = query;
  const statements = data?.items ?? EMPTY_ROWS;
  const detail = useDetailParam(STATEMENT_PARAM, useIsStacked());
  const [uploadOpen, setUploadOpen] = React.useState(false);
  const [picked, setPicked] = React.useState<StatementFilter>(ALL_STATEMENTS);
  const rows = React.useMemo(
    () =>
      statements
        .filter((row) => inScope(scope, row.tenantCode))
        .toSorted((a, b) => b.date.localeCompare(a.date)),
    [statements, scope]
  );
  const filterOptions = React.useMemo(() => statementFilterOptions(rows), [rows]);
  // The last failed statement may be pulled again while its tab is open
  const filter = filterOptions.some((o) => o.value === picked) ? picked : ALL_STATEMENTS;
  const visible = React.useMemo(
    () => (filter === ALL_STATEMENTS ? rows : rows.filter((row) => row.status === filter)),
    [rows, filter]
  );
  const { pagedItems, pagination, setPage } = useClientPagination(
    visible,
    10,
    `${scope}|${filter}`
  );
  const rowById = React.useMemo(() => new Map(rows.map((row) => [row.id, row])), [rows]);
  const active = detail.id ? rowById.get(detail.id) : undefined;
  useCloseMissing(detail, !!data, !!active);
  const activeTenant = active ? byCode.get(active.tenantCode) : undefined;

  return (
    <PageContainer
      isLoading={isLoading}
      pageTitle='Sao kê'
      pageDescription={`Lần tự kéo tiếp theo: ${formatNextPull(now)} giờ VN`}
      pageHeaderAction={
        <>
          <SubmitStatementAction tenants={tenants} defaultTenantId={scopedTenant?.id} />
          <UploadStatementButton
            onClick={() => setUploadOpen(true)}
            disabled={tenants.length === 0}
          />
          <ZButton
            onClick={() => exportStatementsCsv(visible, byCode, scope)}
            disabled={visible.length === 0}
          >
            <Icons.zDownload /> Xuất CSV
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
        <ZGrid>
          <ZCard span={active ? 8 : 12} aria-label='Sao kê đã nhận' className='self-start'>
            <ZCardHeader
              title='Sao kê đã nhận'
              subtitle={isTruncated(data) && `${statements.length}/${data?.total} sao kê mới nhất`}
              action={
                filterOptions.length > 0 && (
                  <ZSegmented
                    size='xs'
                    ariaLabel='Lọc trạng thái'
                    value={filter}
                    onValueChange={setPicked}
                    options={filterOptions}
                  />
                )
              }
            />
            <StatementTable
              rows={pagedItems}
              tenants={byCode}
              showTenant={manyTenants}
              activeId={active?.id}
              onActivate={detail.open}
            />
            <ZPagination pagination={pagination} onPageChange={setPage} className='px-6' />
          </ZCard>
          <ZDetailPane
            open={!!active}
            onClose={detail.close}
            title={active ? `Sao kê ${formatStatementDate(active.date)}` : ''}
          >
            {active && (
              <StatementDetail
                key={active.id}
                row={active}
                brokerCode={activeTenant ? brokerCodeOf(activeTenant) : active.tenantCode}
                onClose={detail.close}
              />
            )}
          </ZDetailPane>
        </ZGrid>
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
