import { AdminRole } from './api/types';

// What an admin may do, mirroring the backend role checks; every nav entry, page guard and action button asks here
export enum Capability {
  // Overview, agents, members, withdrawals, statements, settlements, reconciliation, plans, usage and invoices
  VIEW_DATA = 'VIEW_DATA',
  // Sends a statement file that credits nothing until a super admin approves it
  SUBMIT_STATEMENT = 'SUBMIT_STATEMENT',
  // Approve, reject, confirm or refund a withdrawal, and recheck its payout
  SETTLE_WITHDRAWAL = 'SETTLE_WITHDRAWAL',
  // Balance and ledger of one member
  VIEW_WALLET = 'VIEW_WALLET',
  // Freeze a wallet, suspend a member
  MANAGE_MEMBER = 'MANAGE_MEMBER',
  REVIEW_KYC = 'REVIEW_KYC',
  ANSWER_SUPPORT = 'ANSWER_SUPPORT',
  PULL_STATEMENT = 'PULL_STATEMENT',
  // Retry or ignore refused lines
  RESOLVE_INGEST = 'RESOLVE_INGEST',
  VIEW_CONNECTION = 'VIEW_CONNECTION',
  VIEW_VAULT = 'VIEW_VAULT',
  VIEW_FLAGS = 'VIEW_FLAGS',
  VIEW_AUDIT = 'VIEW_AUDIT',
  // Report a bug or an idea about this console; checked by our own route, not the backend
  SEND_FEEDBACK = 'SEND_FEEDBACK',
  UPLOAD_STATEMENT = 'UPLOAD_STATEMENT',
  REVIEW_SUBMISSION = 'REVIEW_SUBMISSION',
  MANAGE_SETTLEMENT = 'MANAGE_SETTLEMENT',
  VIEW_SOLVENCY = 'VIEW_SOLVENCY',
  // Zentrix's fee per lot and its own wallet, which brokers, operators and members must never learn about
  MANAGE_PLATFORM_FEE = 'MANAGE_PLATFORM_FEE',
  ADJUST_BALANCE = 'ADJUST_BALANCE',
  // Add tenants, change their status, connection, billing email and partner API
  MANAGE_TENANT = 'MANAGE_TENANT',
  MANAGE_BILLING = 'MANAGE_BILLING',
  MANAGE_FLAGS = 'MANAGE_FLAGS',
  MANAGE_EMAILS = 'MANAGE_EMAILS',
  MANAGE_TEAM = 'MANAGE_TEAM',
  // Versions, limits, alerts and backups of the whole platform
  VIEW_SYSTEM = 'VIEW_SYSTEM'
}

const ROLE_CAPABILITIES: Record<AdminRole, ReadonlySet<Capability>> = {
  // The only role that sends files for review: a super admin uploads directly
  [AdminRole.TENANT]: new Set([Capability.VIEW_DATA, Capability.SUBMIT_STATEMENT]),
  [AdminRole.OPERATOR]: new Set([
    Capability.VIEW_DATA,
    Capability.SETTLE_WITHDRAWAL,
    Capability.VIEW_WALLET,
    Capability.MANAGE_MEMBER,
    Capability.REVIEW_KYC,
    Capability.ANSWER_SUPPORT,
    Capability.PULL_STATEMENT,
    Capability.RESOLVE_INGEST,
    Capability.VIEW_CONNECTION,
    Capability.VIEW_VAULT,
    Capability.VIEW_FLAGS,
    Capability.VIEW_AUDIT,
    Capability.SEND_FEEDBACK
  ]),
  [AdminRole.SUPER_ADMIN]: new Set(
    Object.values(Capability).filter((c) => c !== Capability.SUBMIT_STATEMENT)
  )
};

export const roleCan = (role: AdminRole | undefined, capability: Capability): boolean =>
  !!role && ROLE_CAPABILITIES[role].has(capability);
