export enum IngestSource {
  STATEMENT = 'STATEMENT',
  WEBHOOK = 'WEBHOOK',
  // Accepted by the broker service, refused by the commission engine
  WALLET = 'WALLET'
}

export enum IngestStatus {
  OPEN = 'OPEN',
  RESOLVED = 'RESOLVED',
  IGNORED = 'IGNORED'
}

export interface IngestFailureDto {
  id: string;
  tenantId: string;
  tenantCode: string;
  source: IngestSource;
  kind: string;
  ref: string;
  statementDate?: string;
  reason: string;
  status: IngestStatus;
  attempts: number;
  createdAt: string;
  resolvedNote: string;
}

export interface IngestFilters {
  status?: IngestStatus;
  source?: IngestSource;
  // Statement business day, YYYY-MM-DD
  date?: string;
}
