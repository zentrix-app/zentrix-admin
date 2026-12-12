import { downloadCsv } from '@/lib/csv';
import { format, isSameDay } from 'date-fns';
import { AuditEntryDto } from '../api/types';
import { AUDIT_CATEGORY_LABEL, EMPTY_CELL } from '../constants';

const TIME_TODAY = 'HH:mm';
const TIME_EARLIER = 'dd/MM HH:mm';
const TIME_EXPORT = 'yyyy-MM-dd HH:mm';
const CSV_HEADER = ['Lúc', 'Người', 'Thao tác', 'Sàn', 'Loại'];

// Time only for the log's own day, day/month prefix otherwise (as in the design)
export function formatAuditTime(iso: string, asOf: string): string {
  const at = new Date(iso);
  return format(at, isSameDay(at, new Date(asOf)) ? TIME_TODAY : TIME_EARLIER);
}

// Exports the visible rows as CSV
export function downloadAuditCsv(
  rows: AuditEntryDto[],
  actorName: (id: string) => string,
  tenantName: (code?: string) => string
): void {
  downloadCsv(
    `zentrix-audit-${format(new Date(), 'yyyyMMdd-HHmm')}.csv`,
    [...CSV_HEADER],
    rows.map((r) => [
      format(new Date(r.at), TIME_EXPORT),
      actorName(r.actorId),
      r.action,
      tenantName(r.tenantCode),
      AUDIT_CATEGORY_LABEL[r.category]
    ])
  );
}

// Tenant name for a log row; system-wide actions have no tenant
export function tenantCellLabel(names: Map<string, string>, code?: string): string {
  return code ? (names.get(code) ?? code) : EMPTY_CELL;
}
