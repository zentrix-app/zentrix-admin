import type { TenantDto } from '@/features/tenants/api/types';
import { downloadCsv } from '@/lib/csv';
import { EXPORT_FILENAME_PREFIX, SOURCE_LABEL, STATUS_LABEL } from '../constants';
import type { StatementRow } from '../types';

const HEADER = [
  'Ngày',
  'Sàn',
  'Trạng thái',
  'Tổng dòng',
  'Dòng nhận',
  'Dòng từ chối',
  'Nguồn',
  'Nhận lúc',
  'Lỗi'
];

// Exports the per-day statement summary currently in view
export function exportStatementsCsv(
  rows: StatementRow[],
  tenants: Map<string, TenantDto>,
  scope: string
): void {
  downloadCsv(
    `${EXPORT_FILENAME_PREFIX}-${scope}.csv`,
    HEADER,
    rows.map((row) => [
      row.date,
      tenants.get(row.tenantCode)?.name ?? row.tenantCode,
      STATUS_LABEL[row.status],
      row.linesTotal,
      row.linesAccepted,
      row.linesRejected,
      SOURCE_LABEL[row.source],
      row.receivedAt,
      row.error
    ])
  );
}
