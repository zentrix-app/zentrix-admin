import type { StatementStatus } from '@/features/tenants/api/types';

export enum LineKind {
  CLIENT = 'CLIENT',
  ACCOUNT = 'ACCOUNT',
  TRADE = 'TRADE',
  CLAWBACK = 'CLAWBACK'
}

export enum DifferenceType {
  // In the statement, never recorded
  MISSING = 'MISSING',
  // On both sides with different amounts
  MISMATCHED = 'MISMATCHED',
  // Recorded, but the statement does not list it
  EXTRA = 'EXTRA'
}

export interface DifferenceDto {
  type: DifferenceType;
  kind: string;
  ref: string;
  statementUsd?: string;
  recordedUsd?: string;
}

export interface ReconciliationSideDto {
  trades: number;
  clawbacks: number;
  rebateUsd: string;
  clawbackUsd: string;
}

// One broker on one UTC day
export interface ReconciliationDto {
  tenantId: string;
  tenantCode: string;
  date: string;
  // Absent when the broker sent no statement for the day
  statementStatus?: StatementStatus;
  statement: ReconciliationSideDto;
  recorded: ReconciliationSideDto;
  differences: DifferenceDto[];
  // Real numbers; the list above holds at most 100 lines of each type
  counts: Record<DifferenceType, number>;
  differenceCount: number;
  ok: boolean;
}
