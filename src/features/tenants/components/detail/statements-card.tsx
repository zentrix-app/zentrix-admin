'use client';

import * as React from 'react';
import { Icons } from '@/components/icons';
import { ZButton, ZCard, ZPill, ZTable, ZTd, ZTh } from '@/components/zentrix/primitives';
import { LoadError } from '@/components/zentrix/load-error';
import { RepullButton } from '@/features/statements/components/repull-button';
import { UploadStatementButton } from '@/features/statements/components/upload-statement-button';
import { UploadStatementDialog } from '@/features/statements/components/upload-statement-dialog';
import { StatementLines } from '@/features/statements/components/statement-lines';
import { SOURCE_LABEL } from '@/features/statements/constants';
import { downloadCsv } from '@/lib/csv';
import { hasFailed, type QueryLike } from '@/lib/query-group';
import type { TenantDto, TenantStatementDto } from '../../api/types';
import { EMPTY_VALUE, STATEMENT_STATUS_META } from '../../constants';
import { formatDayMonth } from '../../utils/format';

interface StatementRowProps {
  row: TenantStatementDto;
  brokerCode: string;
  showError: boolean;
}

function StatementRow({ row, brokerCode, showError }: StatementRowProps) {
  const meta = STATEMENT_STATUS_META[row.status];
  return (
    <tr>
      <ZTd className='num font-semibold'>{formatDayMonth(row.date)}</ZTd>
      <ZTd>
        <ZPill tone={meta.tone} dot>
          {meta.label}
        </ZPill>
      </ZTd>
      <ZTd className='text-z-text2'>{SOURCE_LABEL[row.source]}</ZTd>
      <ZTd align='right'>
        <StatementLines row={row} />
      </ZTd>
      {showError && (
        <ZTd className='text-z-muted max-w-[320px] truncate' title={row.error}>
          {row.error ?? EMPTY_VALUE}
        </ZTd>
      )}
      <ZTd align='right'>
        {meta.retryable && (
          <RepullButton size='sm' brokerCode={brokerCode} date={row.date}>
            Kéo lại
          </RepullButton>
        )}
      </ZTd>
    </tr>
  );
}

function exportCsv(tenant: TenantDto, rows: TenantStatementDto[]) {
  downloadCsv(
    `sao-ke-${tenant.code}.csv`,
    ['Ngày', 'Trạng thái', 'Nguồn', 'Dòng nhận', 'Tổng dòng', 'Dòng từ chối', 'Lỗi', 'Nhận lúc'],
    rows.map((r) => [
      r.date,
      STATEMENT_STATUS_META[r.status].label,
      SOURCE_LABEL[r.source],
      r.linesAccepted,
      r.linesTotal,
      r.linesRejected,
      r.error,
      r.receivedAt
    ])
  );
}

interface StatementsCardProps {
  tenant: TenantDto;
  statements: TenantStatementDto[];
  query: QueryLike;
}

export function StatementsCard({ tenant, statements, query }: StatementsCardProps) {
  const [uploading, setUploading] = React.useState(false);
  const showError = statements.some((s) => s.error);
  return (
    <ZCard aria-label='Sao kê gần đây'>
      <div className='flex flex-wrap items-center justify-between gap-3 px-6 pt-5 max-[760px]:px-4 max-[760px]:pt-4'>
        <div>
          <h2 className='m-0 text-[15px] font-semibold'>Sao kê gần đây</h2>
          <div className='text-z-muted mt-0.5 text-[11px]'>
            Kéo lại chỉ thêm dòng mới, dòng đã nhận không tính lại
          </div>
        </div>
        <div className='flex flex-wrap items-center gap-2'>
          <UploadStatementButton size='sm' onClick={() => setUploading(true)} />
          <ZButton
            size='sm'
            disabled={!statements.length}
            onClick={() => exportCsv(tenant, statements)}
          >
            <Icons.zDownload /> Xuất CSV
          </ZButton>
        </div>
      </div>
      {hasFailed(query) ? (
        <div className='px-6 pt-4 pb-6 max-[760px]:px-4'>
          <LoadError title='Không tải được sao kê' query={query} />
        </div>
      ) : statements.length === 0 ? (
        <p className='text-z-muted m-0 px-5 pt-4 pb-6 text-[13px]'>
          {query.isLoading ? 'Đang tải sao kê…' : 'Chưa có sao kê nào.'}
        </p>
      ) : (
        <ZTable wrapperClassName='mt-3'>
          <thead>
            <tr>
              <ZTh>Ngày</ZTh>
              <ZTh>Trạng thái</ZTh>
              <ZTh>Nguồn</ZTh>
              <ZTh align='right'>Dòng</ZTh>
              {showError && <ZTh>Lỗi</ZTh>}
              <ZTh align='right'>
                <span className='sr-only'>Hành động</span>
              </ZTh>
            </tr>
          </thead>
          <tbody>
            {statements.map((row) => (
              <StatementRow
                key={row.id}
                row={row}
                brokerCode={tenant.brokerCode}
                showError={showError}
              />
            ))}
          </tbody>
        </ZTable>
      )}
      <UploadStatementDialog
        open={uploading}
        onOpenChange={setUploading}
        tenants={[tenant]}
        defaultTenantId={tenant.id}
      />
    </ZCard>
  );
}
