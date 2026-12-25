import { statementStatusOf } from '@/features/tenants/api/mapper';
import { financeReadApi } from '@/lib/services/finance.service';
import type { ReconciliationRaw, ReconciliationSideRaw } from '@/lib/services/finance.types';
import { DifferenceType, type ReconciliationDto, type ReconciliationSideDto } from './types';

const toSide = (raw: ReconciliationSideRaw): ReconciliationSideDto => ({
  trades: raw.trades,
  clawbacks: raw.clawbacks,
  rebateUsd: raw.rebate_usd,
  clawbackUsd: raw.clawback_usd
});

export const toReconciliation = (raw: ReconciliationRaw): ReconciliationDto => ({
  tenantId: raw.tenant_id,
  tenantCode: raw.tenant_code,
  date: raw.date,
  statementStatus: raw.statement_status ? statementStatusOf(raw.statement_status) : undefined,
  statement: toSide(raw.statement),
  recorded: toSide(raw.recorded),
  differences: [
    ...(raw.missing ?? []).map((l) => ({
      type: DifferenceType.MISSING,
      kind: l.kind,
      ref: l.ref,
      statementUsd: l.amount_usd
    })),
    ...(raw.mismatched ?? []).map((l) => ({
      type: DifferenceType.MISMATCHED,
      kind: l.kind,
      ref: l.ref,
      statementUsd: l.statement_usd,
      recordedUsd: l.recorded_usd
    })),
    ...(raw.not_in_statement ?? []).map((l) => ({
      type: DifferenceType.EXTRA,
      kind: l.kind,
      ref: l.ref,
      recordedUsd: l.amount_usd
    }))
  ],
  counts: {
    [DifferenceType.MISSING]: raw.counts.missing,
    [DifferenceType.MISMATCHED]: raw.counts.mismatched,
    [DifferenceType.EXTRA]: raw.counts.not_in_statement
  },
  differenceCount: raw.counts.missing + raw.counts.mismatched + raw.counts.not_in_statement,
  ok: raw.ok
});

export const reconciliationService = {
  async day(date: string, tenantId?: string): Promise<ReconciliationDto[]> {
    return ((await financeReadApi.reconciliation(date, tenantId)) ?? []).map(toReconciliation);
  }
};
