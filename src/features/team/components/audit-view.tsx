'use client';

import * as React from 'react';
import { Icons } from '@/components/icons';
import PageContainer from '@/components/layout/page-container';
import { ZButton, ZCard, ZCardBody } from '@/components/zentrix/primitives';
import { ZPager } from '@/components/zentrix/z-pager';
import { useTenants } from '@/features/tenants/api/queries';
import { PanelError } from '@/features/tenants/components/detail/panel-error';
import { TenantsLoadNote } from '@/features/tenants/components/shared/tenants-load-note';
import { ALL_TENANTS, useTenantScope } from '@/features/tenants/tenant-scope';
import { apiErrorMessage } from '@/lib/api-error';
import { useAuditLog } from '../api/queries';
import type { AuditFilters } from '../api/types';
import { useCurrentAdmin } from '../hooks/use-current-admin';
import { useTenantNames } from '../hooks/use-tenant-names';
import { downloadAuditCsv, tenantCellLabel } from '../utils/audit-format';
import { AuditFiltersBar } from './audit-filters';
import { AuditTable } from './audit-table';
import { SectionHeading } from './section-heading';

// Admin actions, filtered and paged by the backend; the sidebar scope picks the tenant
export function AuditView() {
  const { isSuperAdmin } = useCurrentAdmin();
  const { scope } = useTenantScope();
  const tenantsQuery = useTenants();
  const tenantId = tenantsQuery.data?.find((t) => t.code === scope)?.id;
  const tenantNames = useTenantNames();
  const [filters, setFilters] = React.useState<AuditFilters>({});
  const [paging, setPaging] = React.useState({ scope, page: 1 });
  // A new scope starts from its first page
  const page = paging.scope === scope ? paging.page : 1;
  // Without its id the chosen tenant would silently turn into every tenant
  const scopeKnown = scope === ALL_TENANTS || !!tenantId;
  const log = useAuditLog({ ...filters, tenantId }, page, scopeKnown);
  const rows = log.data?.items ?? [];
  const tenantName = (code?: string) => tenantCellLabel(tenantNames, code);

  const changeFilters = (next: AuditFilters) => {
    setFilters(next);
    setPaging({ scope, page: 1 });
  };

  return (
    <PageContainer isLoading={log.isLoading} pageEyebrow='Hệ thống' pageTitle='Nhật ký thao tác'>
      <TenantsLoadNote query={tenantsQuery} />
      <ZCard aria-label='Nhật ký'>
        <SectionHeading
          title='Ai đã làm gì'
          subtitle={
            isSuperAdmin
              ? 'Mọi thay đổi về tiền, sàn và tài khoản đều được ghi lại, không xoá được'
              : 'Thao tác trên các sàn bạn được giao, không xoá được'
          }
          action={
            <ZButton
              size='sm'
              disabled={!rows.length}
              onClick={() => downloadAuditCsv(rows, tenantName)}
            >
              <Icons.download aria-hidden='true' /> Xuất trang này
            </ZButton>
          }
        />
        <AuditFiltersBar value={filters} onChange={changeFilters} canPickAdmin={isSuperAdmin} />
        {log.isError ? (
          <ZCardBody>
            <PanelError
              title='Không tải được nhật ký'
              detail={apiErrorMessage(log.error, 'Có lỗi khi tải dữ liệu')}
              onRetry={() => void log.refetch()}
              retrying={log.isFetching}
            />
          </ZCardBody>
        ) : (
          <>
            <AuditTable rows={rows} tenantName={tenantName} />
            {log.data && !rows.length && (
              <p className='text-z-muted m-0 px-6 py-10 text-center text-[13px]'>
                Chưa có thao tác nào khớp bộ lọc và phạm vi sàn đang chọn.
              </p>
            )}
            <ZPager
              page={page}
              totalPages={log.data?.totalPages ?? 1}
              total={log.data?.total ?? 0}
              noun='thao tác'
              disabled={log.isPlaceholderData}
              onPageChange={(next) => setPaging({ scope, page: next })}
            />
          </>
        )}
      </ZCard>
    </PageContainer>
  );
}
