import { statementStatusOf } from '@/features/tenants/api/mapper';
import type { AdminStatementRaw } from '@/lib/services/admin.types';
import { StatementSource, type StatementRow } from '../types';

export const statementSourceOf = (source: string): StatementSource =>
  source === StatementSource.ADMIN_UPLOAD ? StatementSource.ADMIN_UPLOAD : StatementSource.AUTO;

export const toStatementRow = (raw: AdminStatementRaw): StatementRow => ({
  id: raw.id,
  tenantId: raw.tenant_id,
  tenantCode: raw.tenant_code,
  date: raw.date,
  status: statementStatusOf(raw.status),
  source: statementSourceOf(raw.source),
  receivedAt: raw.received_at,
  linesTotal: raw.lines_total,
  linesAccepted: raw.lines_accepted,
  linesRejected: raw.lines_rejected,
  error: raw.error ?? undefined
});
