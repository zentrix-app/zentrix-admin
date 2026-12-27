'use client';

import { Icons } from '@/components/icons';
import { ZButton, ZPill, ZTable, ZTd, ZTh, zText } from '@/components/zentrix/primitives';
import { lineKindLabel } from '@/features/reconciliation/constants';
import { Capability } from '@/features/team/capabilities';
import { useCurrentAdmin } from '@/features/team/hooks/use-current-admin';
import type { TenantDto } from '@/features/tenants/api/types';
import { TenantCell } from '@/features/tenants/components/shared/tenant-cell';
import { formatReportDay } from '@/lib/report-day';
import { cn } from '@/lib/utils';
import { IngestStatus, type IngestFailureDto } from '../api/types';
import { ingestReason } from '../lib/reason-text';
import { INGEST_SOURCE_LABEL, INGEST_STATUS_META } from '../constants';

interface IngestTableProps {
  rows: IngestFailureDto[];
  tenants: Map<string, TenantDto>;
  showTenant: boolean;
  // Row whose retry is running
  retryingId?: string;
  onRetry: (row: IngestFailureDto) => void;
  onIgnore: (row: IngestFailureDto) => void;
}

function Actions({
  row,
  retryingId,
  onRetry,
  onIgnore
}: Omit<IngestTableProps, 'rows' | 'tenants' | 'showTenant'> & { row: IngestFailureDto }) {
  const busy = retryingId === row.id;
  return (
    <span className='flex justify-end gap-2 max-[760px]:mt-2 max-[760px]:justify-start'>
      <ZButton size='sm' disabled={!!retryingId} onClick={() => onRetry(row)}>
        {busy ? <Icons.spinner className='animate-spin' /> : <Icons.refresh />} Thử lại
      </ZButton>
      <ZButton size='sm' variant='ghost' disabled={busy} onClick={() => onIgnore(row)}>
        Bỏ qua
      </ZButton>
    </span>
  );
}

function Reason({ reason }: { reason: string }) {
  const { text, detail } = ingestReason(reason);
  return (
    <>
      {text}
      {detail && <span className='text-z-muted block text-[11px]'>{detail}</span>}
    </>
  );
}

export function IngestTable({ rows, tenants, showTenant, ...handlers }: IngestTableProps) {
  const { can } = useCurrentAdmin();
  const actionable = can(Capability.RESOLVE_INGEST);
  return (
    <ZTable wrapperClassName='mt-4'>
      <thead>
        <tr>
          <ZTh>Dòng</ZTh>
          {showTenant && <ZTh className='max-[760px]:hidden'>Sàn</ZTh>}
          <ZTh className='max-[760px]:hidden'>Nguồn</ZTh>
          <ZTh>Lý do từ chối</ZTh>
          <ZTh align='right' className='max-[760px]:hidden'>
            Lần thử
          </ZTh>
          <ZTh className='max-[760px]:hidden'>Trạng thái</ZTh>
          {actionable && (
            <ZTh align='right' className='max-[760px]:hidden'>
              <span className='sr-only'>Thao tác</span>
            </ZTh>
          )}
        </tr>
      </thead>
      <tbody>
        {rows.length === 0 && (
          <tr>
            <ZTd colSpan={7} className='text-z-muted py-10 text-center text-[13px]'>
              Không có dòng lỗi nào khớp bộ lọc.
            </ZTd>
          </tr>
        )}
        {rows.map((row) => {
          const status = INGEST_STATUS_META[row.status];
          const actions = row.status === IngestStatus.OPEN &&
            can(Capability.RESOLVE_INGEST, row.tenantId) && <Actions row={row} {...handlers} />;
          return (
            <tr key={row.id}>
              <ZTd>
                <span className={cn(zText.mono, 'block text-[12px] font-semibold')}>{row.ref}</span>
                <span className='text-z-muted text-[11px]'>{lineKindLabel(row.kind)}</span>
                {/* Phones have no room for the hidden columns, and the actions move under the reason */}
                {showTenant && (
                  <span className='text-z-muted hidden text-[11px] max-[760px]:block'>
                    {tenants.get(row.tenantCode)?.name ?? row.tenantCode}
                  </span>
                )}
                <span className='text-z-muted hidden text-[11px] max-[760px]:block'>
                  {INGEST_SOURCE_LABEL[row.source]} · {status.label.toLowerCase()}
                </span>
              </ZTd>
              {showTenant && (
                <ZTd className='max-[760px]:hidden'>
                  <TenantCell code={row.tenantCode} tenant={tenants.get(row.tenantCode)} />
                </ZTd>
              )}
              <ZTd className='text-[12px] max-[760px]:hidden'>
                <span className='block'>{INGEST_SOURCE_LABEL[row.source]}</span>
                <span className='text-z-muted text-[11px]'>
                  {row.statementDate
                    ? `ngày ${formatReportDay(row.statementDate)}`
                    : `nhận ${formatReportDay(row.createdAt)}`}
                </span>
              </ZTd>
              <ZTd className='max-w-[360px] min-w-[220px] max-[760px]:min-w-[130px] text-[12px] break-words whitespace-normal'>
                <Reason reason={row.reason} />
                {row.resolvedNote && (
                  <span className='text-z-muted block text-[11px]'>
                    Ghi chú: {row.resolvedNote}
                  </span>
                )}
                <div className='hidden max-[760px]:block'>{actions}</div>
              </ZTd>
              <ZTd align='right' className='max-[760px]:hidden'>
                {row.attempts}
              </ZTd>
              <ZTd className='max-[760px]:hidden'>
                <ZPill tone={status.tone} dot>
                  {status.label}
                </ZPill>
              </ZTd>
              {actionable && (
                <ZTd align='right' className='max-[760px]:hidden'>
                  {actions}
                </ZTd>
              )}
            </tr>
          );
        })}
      </tbody>
    </ZTable>
  );
}
