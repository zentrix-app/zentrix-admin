export enum TenantStatus {
  ACTIVE = 'ACTIVE',
  SETUP = 'SETUP',
  PAUSED = 'PAUSED'
}

// Shared health scale for SSO, webhook, statement and wallet signals
export enum HealthLevel {
  OK = 'OK',
  WARN = 'WARN',
  DOWN = 'DOWN',
  INFO = 'INFO',
  NONE = 'NONE'
}

export enum StatementStatus {
  PROCESSED = 'PROCESSED',
  PARTIAL = 'PARTIAL',
  FAILED = 'FAILED',
  PENDING = 'PENDING'
}

export interface TenantSignal {
  level: HealthLevel;
  label: string;
  // Longer status for the tenant connection tiles
  headline?: string;
  hint?: string;
}

export interface TenantF0Dto {
  name: string;
  initials: string;
  email: string;
  referralCode: string;
  brokerClientId: string;
  since: string;
}

export interface TenantDto {
  id: string;
  code: string;
  // Backend broker code for /brokers/:broker/* endpoints; falls back to code
  brokerCode?: string;
  name: string;
  initial: string;
  // Avatar tone for the logo tile; exchange yellow when omitted
  markTone?: 1 | 2 | 3 | 4 | 5;
  domain: string;
  status: TenantStatus;
  // 1-based onboarding step while status is SETUP
  setupStep?: number;
  createdAt: string;
  memberCount?: number;
  f1Count?: number;
  f2Count?: number;
  unlinkedCount?: number;
  monthCommissionUsd?: number;
  // Rolling 30-day commission for the tenant list
  commission30dUsd?: number;
  runningWithdrawalUsdt?: number;
  runningWithdrawalCount?: number;
  // HH:mm of the last connection health check
  connectionCheckedAt?: string;
  sso: TenantSignal;
  webhook: TenantSignal;
  statement: TenantSignal;
  f0?: TenantF0Dto;
  // F0 tenant_user id; enables the real wallet-svc tree in the detail page
  f0TenantUserId?: string;
}

// Tree tab counts; undefined renders as an empty value
export interface TenantTreeCounts {
  f1?: number;
  f2?: number;
  unlinked?: number;
}

export interface TenantStatementDto {
  date: string;
  status: StatementStatus;
  tradeCount?: number;
  commissionUsd?: number;
  note?: string;
}
