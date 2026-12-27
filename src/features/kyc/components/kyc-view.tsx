'use client';

import * as React from 'react';
import PageContainer from '@/components/layout/page-container';
import { Skeleton } from '@/components/ui/skeleton';
import { LoadError } from '@/components/zentrix/load-error';
import { ZCard, ZCardBody, ZTabs } from '@/components/zentrix/primitives';
import { ZPager } from '@/components/zentrix/z-pager';
import { TenantsLoadNote } from '@/features/tenants/components/shared/tenants-load-note';
import { useScopedTenant } from '@/features/tenants/hooks/use-scoped-tenant';
import { hasFailed } from '@/lib/query-group';
import { useKycQueue } from '../api/queries';
import { KycStatus, type KycRowDto } from '../api/types';
import { EMPTY_COPY, KYC_STATUS_META } from '../constants';
import { KycSheet } from './kyc-sheet';
import { KycTable } from './kyc-table';

const TABS = Object.values(KycStatus).map((status) => ({
  value: status,
  label: KYC_STATUS_META[status].label
}));

export function KycView() {
  const { tenantsQuery, tenant, tenantName, manyTenants, scopeKnown } = useScopedTenant();
  return (
    <PageContainer
      pageTitle='Xác minh danh tính'
      pageDescription='Mỗi lần mở một hồ sơ đều được ghi vào nhật ký'
    >
      <TenantsLoadNote query={tenantsQuery} />
      {/* A changed scope starts again at page 1 */}
      <KycQueue
        key={tenant?.id ?? 'all'}
        tenantId={tenant?.id}
        ready={scopeKnown}
        tenantName={tenantName}
        showTenant={manyTenants}
      />
    </PageContainer>
  );
}

interface KycQueueProps {
  tenantId?: string;
  ready: boolean;
  tenantName: (code: string) => string;
  showTenant: boolean;
}

function KycQueue({ tenantId, ready, tenantName, showTenant }: KycQueueProps) {
  const [status, setStatus] = React.useState(KycStatus.PENDING);
  const [page, setPage] = React.useState(1);
  const [open, setOpen] = React.useState<KycRowDto | null>(null);
  const queue = useKycQueue({ status, tenantId }, page, ready);
  const { data } = queue;

  return (
    <ZCard aria-label='Hồ sơ xác minh' className='overflow-hidden'>
      <ZTabs
        ariaLabel='Lọc trạng thái'
        items={TABS}
        value={status}
        onChange={(next) => {
          setStatus(next);
          setPage(1);
        }}
        className='px-4'
      />
      {hasFailed(queue) && (
        <ZCardBody>
          <LoadError title='Không tải được danh sách hồ sơ' query={queue} />
        </ZCardBody>
      )}
      {!data && !hasFailed(queue) && <Skeleton className='m-6 h-48 rounded-xl' />}
      {data && (
        <>
          {data.items.length ? (
            <KycTable
              rows={data.items}
              tenantName={tenantName}
              showTenant={showTenant}
              onOpen={setOpen}
            />
          ) : (
            <p className='text-z-muted m-0 px-6 py-10 text-center text-[13px]'>
              {EMPTY_COPY[status]}
            </p>
          )}
          <ZPager
            page={data.page}
            totalPages={data.totalPages}
            total={data.total}
            noun='hồ sơ'
            disabled={queue.isPlaceholderData}
            onPageChange={setPage}
          />
        </>
      )}
      {open && (
        <KycSheet
          key={open.tenantUserId}
          row={open}
          tenantName={tenantName(open.tenantCode)}
          onClose={() => setOpen(null)}
        />
      )}
    </ZCard>
  );
}
