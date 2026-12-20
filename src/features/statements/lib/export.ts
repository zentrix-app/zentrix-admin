import type { TenantDto } from '@/features/tenants/api/types';
import { downloadCsv } from '@/lib/csv';
import { EXPORT_FILENAME_PREFIX, SOURCE_LABEL, STATUS_LABEL } from '../constants';
import type { StatementRow } from '../types';

const HEADER = [
  'Ngày',
  'Sàn',
  'Trạng thái',
  'Lệnh',
  'Thu hồi',
  'Hoa hồng (USD)',
  'Nguồn',
  'Dòng bị từ chối'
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
      row.tradeCount,
      row.revokedCount,
      row.commissionUsd?.toFixed(2),
      [SOURCE_LABEL[row.source], row.sourceNote].filter(Boolean).join(' · '),
      row.rejected.length
    ])
  );
}
