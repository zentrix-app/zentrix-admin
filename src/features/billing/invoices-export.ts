import type { TenantDto } from '@/features/tenants/api/types';
import { downloadCsv } from '@/lib/csv';
import { formatLastDay, formatReportDay } from '@/lib/report-day';
import { InvoiceLineKind, type InvoiceDto } from './api/types';
import { INVOICE_CSV_HEADER, INVOICE_STATUS_META } from './constants';
import { linesTotal } from './utils';

export function exportInvoices(
  rows: InvoiceDto[],
  tenantByCode: Map<string, TenantDto>,
  asOf: string
): void {
  downloadCsv(
    `zentrix-hoa-don-${asOf}.csv`,
    INVOICE_CSV_HEADER,
    rows.map((i) => [
      i.number,
      tenantByCode.get(i.tenantCode)?.name ?? i.tenantCode,
      formatReportDay(i.periodStart),
      formatLastDay(i.periodEnd),
      linesTotal(i, InvoiceLineKind.PLAN_FEE),
      linesTotal(i, InvoiceLineKind.REVENUE_SHARE),
      i.totalUsd,
      i.paidUsd,
      INVOICE_STATUS_META[i.status].label,
      i.dueAt ? formatReportDay(i.dueAt) : ''
    ])
  );
}
