'use client';

import * as React from 'react';
import { toast } from 'sonner';
import { LoadError } from '@/components/zentrix/load-error';
import { ZCard, ZCardBody, ZCardHeader } from '@/components/zentrix/primitives';
import { ReasonDialog } from '@/components/zentrix/reason-dialog';
import { ZConfirm } from '@/components/zentrix/z-confirm';
import type { TenantDto } from '@/features/tenants/api/types';
import { formatDecimal } from '@/lib/decimal';
import {
  useApproveSubmission,
  useRejectSubmission,
  useSubmissions
} from '../api/submission-queries';
import { reviewErrorText } from '../lib/error-text';
import { formatStatementDate } from '../lib/format';
import { toastStatementResult } from '../lib/toast-result';
import { SubmissionStatus, type StatementSubmission } from '../types';
import { SubmissionsTable } from './submissions-table';

interface SubmissionsCardProps {
  tenants: TenantDto[];
  // Super admins see only what waits for them, and no card when nothing does;
  // a broker's account sees its whole history
  canReview: boolean;
}

enum Decision {
  APPROVE = 'APPROVE',
  REJECT = 'REJECT'
}

export function SubmissionsCard({ tenants, canReview }: SubmissionsCardProps) {
  const query = useSubmissions(tenants);
  const approve = useApproveSubmission();
  const reject = useRejectSubmission();
  const [ask, setAsk] = React.useState<{ kind: Decision; row: StatementSubmission } | null>(null);
  const rows = canReview
    ? query.rows.filter((r) => r.status === SubmissionStatus.PENDING)
    : query.rows;
  if (canReview && !query.error && rows.length === 0) return null;
  const names = new Map(tenants.map((t) => [t.id, t.name]));
  const close = () => setAsk(null);
  const day = ask ? formatStatementDate(ask.row.date) : '';

  const runApprove = async (row: StatementSubmission) => {
    try {
      toastStatementResult(await approve.mutateAsync(row.id), `Đã duyệt sao kê ${day}`);
    } catch (err) {
      toast.error(reviewErrorText(err, 'Chưa duyệt được sao kê'));
    }
    close();
  };

  const runReject = async (row: StatementSubmission, reason: string) => {
    try {
      await reject.mutateAsync({ id: row.id, reason });
      toast.success(`Đã từ chối sao kê ${day}`);
    } catch (err) {
      toast.error(reviewErrorText(err, 'Chưa từ chối được sao kê'));
    }
    close();
  };

  const title = canReview ? 'Sao kê sàn gửi, chờ duyệt' : 'Sao kê bạn đã gửi';
  return (
    <ZCard aria-label={title}>
      <ZCardHeader
        title={title}
        subtitle={
          canReview
            ? 'Chỉ khi duyệt, sao kê mới được tính hoa hồng'
            : 'Zentrix duyệt xong thì sao kê mới được tính hoa hồng'
        }
      />
      {query.error ? (
        <ZCardBody>
          <LoadError title='Không tải được sao kê đã gửi' query={query} />
        </ZCardBody>
      ) : rows.length === 0 ? (
        <ZCardBody className='text-z-muted text-[13px]'>
          {query.isLoading ? 'Đang tải…' : 'Bạn chưa gửi sao kê nào.'}
        </ZCardBody>
      ) : (
        <SubmissionsTable
          rows={rows}
          tenantName={(id) => names.get(id) ?? id}
          showTenant={tenants.length > 1}
          onApprove={canReview ? (row) => setAsk({ kind: Decision.APPROVE, row }) : undefined}
          onReject={canReview ? (row) => setAsk({ kind: Decision.REJECT, row }) : undefined}
        />
      )}
      {ask?.kind === Decision.APPROVE && (
        <ZConfirm
          open
          onOpenChange={(open) => !open && close()}
          title={`Duyệt sao kê ${day} của ${names.get(ask.row.tenantId) ?? ''}?`}
          description={`${ask.row.tradeCount} lệnh, sàn trả ${formatDecimal(ask.row.rebateUsd)} USD và ${ask.row.clawbackCount} khoản thu hồi ${formatDecimal(ask.row.clawbackUsd)} USD sẽ được ghi nhận ngay. Dòng đã nhận từ trước không tính lại.`}
          confirmLabel='Duyệt sao kê'
          pending={approve.isPending}
          onConfirm={() => void runApprove(ask.row)}
        />
      )}
      {ask?.kind === Decision.REJECT && (
        <ReasonDialog
          title={`Từ chối sao kê ${day}?`}
          description='Sàn sẽ thấy lý do này và có thể gửi lại bản khác.'
          confirmLabel='Từ chối sao kê'
          placeholder='Ví dụ: thiếu lệnh của nhóm tài khoản Cent'
          pending={reject.isPending}
          onConfirm={(reason) => void runReject(ask.row, reason)}
          onClose={close}
        />
      )}
    </ZCard>
  );
}
