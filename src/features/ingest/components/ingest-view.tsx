'use client';

import * as React from 'react';
import { toast } from 'sonner';
import PageContainer from '@/components/layout/page-container';
import { Skeleton } from '@/components/ui/skeleton';
import { LoadError } from '@/components/zentrix/load-error';
import { ZCard, ZCardBody, ZCardHeader } from '@/components/zentrix/primitives';
import { ReasonDialog } from '@/components/zentrix/reason-dialog';
import { ZPager } from '@/components/zentrix/z-pager';
import { TenantsLoadNote } from '@/features/tenants/components/shared/tenants-load-note';
import { useScopedPage } from '@/features/tenants/hooks/use-scoped-page';
import { useScopedTenant } from '@/features/tenants/hooks/use-scoped-tenant';
import { hasFailed } from '@/lib/query-group';
import { useIgnoreIngest, useIngestFailures, useRetryIngest } from '../api/queries';
import { IngestStatus, type IngestFailureDto, type IngestFilters } from '../api/types';
import { PAGE_EYEBROW } from '../constants';
import { ingestErrorText } from '../lib/reason-text';
import { IngestFiltersBar } from './ingest-filters';
import { IngestTable } from './ingest-table';

type IngestViewProps = Pick<IngestFilters, 'source' | 'date'>;

export function IngestView({ source, date }: IngestViewProps) {
  const { scope, tenantsQuery, byCode, tenant, scopeKnown } = useScopedTenant();
  const [filters, setFilters] = React.useState<IngestFilters>({
    status: IngestStatus.OPEN,
    source,
    date
  });
  const [page, setPage] = useScopedPage(scope);
  const [ignoring, setIgnoring] = React.useState<IngestFailureDto | null>(null);
  const list = useIngestFailures(filters, tenant?.id, page, scopeKnown);
  const retry = useRetryIngest();
  const ignore = useIgnoreIngest();
  const { data } = list;

  const runRetry = async (row: IngestFailureDto) => {
    try {
      await retry.mutateAsync(row);
      toast.success(`Đã nhận dòng ${row.ref}`);
    } catch (err) {
      toast.error(ingestErrorText(err, `Dòng ${row.ref} vẫn chưa được nhận`));
    }
  };

  const runIgnore = async (row: IngestFailureDto, reason: string) => {
    try {
      await ignore.mutateAsync({ id: row.id, reason });
      toast.success(`Đã bỏ qua dòng ${row.ref}`);
    } catch (err) {
      toast.error(ingestErrorText(err, 'Chưa bỏ qua được'));
    }
    setIgnoring(null);
  };

  return (
    <PageContainer pageEyebrow={PAGE_EYEBROW} pageTitle='Dữ liệu lỗi'>
      <TenantsLoadNote query={tenantsQuery} />
      <ZCard aria-label='Dòng bị từ chối'>
        <ZCardHeader
          title='Dòng bị từ chối'
          subtitle='Sửa nguyên nhân trước rồi thử lại. Dòng sàn gửi lại đúng sẽ tự đóng.'
        />
        <IngestFiltersBar
          value={filters}
          onChange={(next) => {
            setFilters(next);
            setPage(1);
          }}
        />
        {hasFailed(list) && (
          <ZCardBody>
            <LoadError title='Không tải được dữ liệu lỗi' query={list} />
          </ZCardBody>
        )}
        {list.isLoading && <Skeleton className='m-6 h-64 rounded-xl' />}
        {data && (
          <>
            <IngestTable
              rows={data.items}
              tenants={byCode}
              retryingId={retry.isPending ? retry.variables.id : undefined}
              onRetry={(row) => void runRetry(row)}
              onIgnore={setIgnoring}
            />
            <ZPager
              page={data.page}
              totalPages={data.totalPages}
              total={data.total}
              noun='dòng'
              disabled={list.isPlaceholderData}
              onPageChange={setPage}
            />
          </>
        )}
      </ZCard>
      {ignoring && (
        <ReasonDialog
          title={`Bỏ qua dòng ${ignoring.ref}?`}
          description='Dòng này sẽ không được tính hoa hồng. Nếu sàn gửi lại dòng đúng, hệ thống vẫn nhận.'
          confirmLabel='Bỏ qua dòng này'
          placeholder='Ví dụ: tài khoản thử nghiệm của sàn'
          pending={ignore.isPending}
          onConfirm={(reason) => void runIgnore(ignoring, reason)}
          onClose={() => setIgnoring(null)}
        />
      )}
    </PageContainer>
  );
}
