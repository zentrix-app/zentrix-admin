import { StatementSource } from '@/features/statements/types';
import type { RoleShares } from '@/lib/role-shares';

export enum TenantStatus {
  ACTIVE = 'ACTIVE',
  SETUP = 'SETUP',
  PAUSED = 'PAUSED'
}

// tenants.status values the admin can set
export enum TenantBackendStatus {
  ACTIVE = 'ACTIVE',
  SUSPENDED = 'SUSPENDED'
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
  // Absent until this person signs in to Zentrix
  email?: string;
  brokerClientId: string;
  since: string;
}

// Rolling 30-day commission as decimal strings: net = gross - recalled = the three shares
export interface TenantCommissionDto {
  net: string;
  gross: string;
  recalled: string;
  shares: RoleShares;
}

// Broker tenant as admin-svc reports it; every figure comes from the backend
export interface TenantDto {
  id: string;
  code: string;
  // Backend broker code for /brokers/:broker/* endpoints; the tenant code by convention
  brokerCode: string;
  name: string;
  // Where issued invoices are emailed; empty when they are not
  billingEmail: string;
  initial: string;
  markTone: 1 | 2 | 3 | 4 | 5;
  status: TenantStatus;
  // Backend status alone: members can log in
  isActive: boolean;
  // What is still missing before the tenant works
  setupGaps: TenantSetupGap[];
  createdAt: string;
  memberCount: number;
  f1Count: number;
  f2Count: number;
  unlinkedCount: number;
  tradingAccountCount: number;
  unownedAccountCount: number;
  partnerClientCount: number;
  monthCommissionUsd: number;
  // Rolling 30-day figures
  commission30dUsd: number;
  // Absent on a backend without the breakdown
  commission30d?: TenantCommissionDto;
  trades30d: number;
  lots30d: number;
  clawback30dUsd: number;
  runningWithdrawalUsdt: number;
  runningWithdrawalCount: number;
  reviewWithdrawalCount: number;
  pendingApprovalCount: number;
  lastTradeAt?: string;
  sso: TenantSignal;
  webhook: TenantSignal;
  statement: TenantSignal;
  // The F0 who has been here longest; f0Count counts all
  f0?: TenantF0Dto;
  f0Count: number;
  f0Names: string[];
}

export enum TenantSetupGap {
  SSO = 'SSO',
  F0 = 'F0'
}

export interface TenantStatementDto {
  id: string;
  date: string;
  status: StatementStatus;
  source: StatementSource;
  linesTotal: number;
  linesAccepted: number;
  linesRejected: number;
  error?: string;
  receivedAt: string;
}
