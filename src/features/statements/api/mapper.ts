import { StatementStatus } from '@/features/tenants/api/types';
import type { AdminStatementRaw } from '@/lib/services/admin.types';
import { StatementSource, type StatementRow } from '../types';

export const toStatementRow = (raw: AdminStatementRaw): StatementRow => ({
  id: raw.id,
  tenantId: raw.tenant_id,
  tenantCode: raw.tenant_code,
  date: raw.date,
  status: raw.status as StatementStatus,
  source: raw.source === 'UPLOAD' ? StatementSource.ADMIN_UPLOAD : StatementSource.AUTO,
  receivedAt: raw.received_at,
  linesTotal: raw.lines_total,
  linesAccepted: raw.lines_accepted,
  linesRejected: raw.lines_rejected,
  error: raw.error ?? undefined
});
