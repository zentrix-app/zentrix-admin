import { downloadCsv } from '@/lib/csv';
import { REPORT_TIME_ZONE, reportDay } from '@/lib/report-day';
import type { AuditChange, AuditEntryDto } from '../api/types';
import { auditActionLabel, auditCategoryLabel } from '../audit-labels';
import { EMPTY_CELL } from '../constants';

const CSV_HEADER = ['Lúc', 'Người', 'Thao tác', 'Đối tượng', 'Thay đổi', 'Sàn', 'Loại'];

const timeFormat = new Intl.DateTimeFormat('vi-VN', {
  timeZone: REPORT_TIME_ZONE,
  hour12: false,
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit'
});

// Report-zone time, since operators and tenants read every day in Vietnam time
export const formatAuditTime = (iso: string): string => timeFormat.format(new Date(iso));

export const formatChange = ({ field, before, after }: AuditChange): string =>
  `${field}: ${before ?? EMPTY_CELL} → ${after ?? EMPTY_CELL}`;

// Exports the rows on the current page
export function downloadAuditCsv(
  rows: AuditEntryDto[],
  tenantName: (code?: string) => string
): void {
  downloadCsv(
    `zentrix-nhat-ky-${reportDay(new Date())}.csv`,
    CSV_HEADER,
    rows.map((r) => [
      formatAuditTime(r.at),
      r.actorName,
      auditActionLabel(r.action),
      r.target,
      r.changes.map(formatChange).join('; '),
      tenantName(r.tenantCode),
      auditCategoryLabel(r.category)
    ])
  );
}

// Tenant name for a log row; system-wide actions have no tenant
export function tenantCellLabel(names: Map<string, string>, code?: string): string {
  return code ? (names.get(code) ?? code) : EMPTY_CELL;
}
