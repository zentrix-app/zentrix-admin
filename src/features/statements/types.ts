import type { StatementStatus } from '@/features/tenants/api/types';

export enum StatementSource {
  AUTO = 'auto',
  ADMIN_UPLOAD = 'admin_upload',
  HOLIDAY = 'holiday'
}

export interface RejectedLine {
  kind: string;
  ref: string;
  reason: string;
}

export interface StatementRow {
  id: string;
  tenantCode: string;
  // Statement business day, YYYY-MM-DD
  date: string;
  status: StatementStatus;
  tradeCount?: number;
  revokedCount?: number;
  commissionUsd?: number;
  source: StatementSource;
  sourceNote?: string;
  pulledAt?: string;
  receivedLines?: number;
  totalsMatch?: boolean;
  rejected: RejectedLine[];
}

// broker-svc statement processing result (CSV upload and pull share it)
export interface UploadReportResult {
  accepted: number;
  rejected: number;
  errors?: RejectedLine[];
}

export interface UploadReportPayload {
  tenantId: string;
  file: File;
}

export type PullStatementResult = UploadReportResult;

// broker-svc POST /brokers/{broker}/statements/pull?date=
export interface PullStatementPayload {
  brokerCode: string;
  // Statement business day, YYYY-MM-DD
  date: string;
}
