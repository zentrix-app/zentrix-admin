'use client';

import * as React from 'react';
import { toast } from 'sonner';
import { Skeleton } from '@/components/ui/skeleton';
import { LoadError } from '@/components/zentrix/load-error';
import { ZCard, ZCardBody, ZCardHeader } from '@/components/zentrix/primitives';
import { ZConfirm } from '@/components/zentrix/z-confirm';
import { ZPager } from '@/components/zentrix/z-pager';
import { apiErrorMessage } from '@/lib/api-error';
import { hasFailed } from '@/lib/query-group';
import { useEmailLogs, useEmailTemplates, useResendEmail } from '../api/queries';
import type { EmailLogDto, EmailLogFilters } from '../api/types';
import {
  LOG_RETENTION_DAYS,
  MANUAL_QUOTA_MESSAGE,
  REJECTED_MESSAGE,
  SEARCH_DELAY_MS
} from '../constants';
import { useDebounced } from '../hooks/use-debounced';
import { EmailLogFiltersBar } from './email-log-filters';
import { EmailLogTable } from './email-log-table';

export function EmailLogs() {
  const [filters, setFilters] = React.useState<EmailLogFilters>({});
  const [page, setPage] = React.useState(1);
  const [asking, setAsking] = React.useState<EmailLogDto>();
  const logs = useEmailLogs(useDebounced(filters, SEARCH_DELAY_MS), page);
  const { data: templates = [] } = useEmailTemplates();
  const names = new Map(templates.map((t) => [t.key, t.name]));
  const resend = useResendEmail();
  const rows = logs.data?.items ?? [];

  const confirmResend = async () => {
    if (!asking) return;
    try {
      await resend.mutateAsync(asking.id);
      toast.success(`Đã gửi lại tới ${asking.recipient}`);
    } catch (err) {
      toast.error(
        apiErrorMessage(err, 'Chưa gửi lại được', {
          422: REJECTED_MESSAGE,
          429: MANUAL_QUOTA_MESSAGE
        })
      );
    }
    setAsking(undefined);
  };

  return (
    <ZCard aria-label='Lịch sử gửi'>
      <ZCardHeader
        title='Email đã gửi'
        subtitle={`Giữ ${LOG_RETENTION_DAYS} ngày. Mã đăng nhập và mã OTP luôn được che.`}
      />
      <EmailLogFiltersBar
        value={filters}
        templates={templates}
        onChange={(next) => {
          setFilters(next);
          setPage(1);
        }}
      />
      {logs.isLoading && <Skeleton className='m-6 h-64 rounded-xl' />}
      {hasFailed(logs) && (
        <ZCardBody>
          <LoadError title='Không tải được lịch sử gửi' query={logs} />
        </ZCardBody>
      )}
      {logs.data && (
        <>
          <EmailLogTable rows={rows} names={names} onResend={setAsking} />
          <ZPager
            page={logs.data.page}
            totalPages={logs.data.totalPages}
            total={logs.data.total}
            noun='email'
            disabled={logs.isPlaceholderData}
            onPageChange={setPage}
          />
        </>
      )}
      <ZConfirm
        open={!!asking}
        onOpenChange={(open) => !open && setAsking(undefined)}
        title='Gửi lại email này?'
        description={`Gửi tới ${asking?.recipient ?? ''} với nội dung mẫu hiện tại.`}
        confirmLabel='Gửi lại'
        pending={resend.isPending}
        onConfirm={() => void confirmResend()}
      />
    </ZCard>
  );
}
