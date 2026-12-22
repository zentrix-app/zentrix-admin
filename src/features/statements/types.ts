import type { StatementStatus } from '@/features/tenants/api/types';

export enum StatementSource {
  AUTO = 'PULL',
  ADMIN_UPLOAD = 'UPLOAD'
}

export interface RejectedLine {
  kind: string;
  ref: string;
  reason: string;
}

// One processed statement as broker-svc stored it
export interface StatementRow {
  id: string;
  tenantId: string;
  tenantCode: string;
  // Statement business day, YYYY-MM-DD
  date: string;
  status: StatementStatus;
  source: StatementSource;
  receivedAt: string;
  linesTotal: number;
  linesAccepted: number;
  linesRejected: number;
  error?: string;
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
