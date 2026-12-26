import type { StatementStatus } from '@/features/tenants/api/types';

export enum StatementSource {
  AUTO = 'PULL',
  ADMIN_UPLOAD = 'UPLOAD'
}

export enum SubmissionStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED'
}

// A statement a broker's own account sent for approval
export interface StatementSubmission {
  id: string;
  tenantId: string;
  // Statement business day, YYYY-MM-DD
  date: string;
  fileName: string;
  tradeCount: number;
  clawbackCount: number;
  rebateUsd: string;
  clawbackUsd: string;
  status: SubmissionStatus;
  rejectReason: string;
  submittedBy: string;
  createdAt: string;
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
