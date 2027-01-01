import type { SystemStatusRaw } from '@/lib/services/system.types';
import { MonitoringState, type SystemStatusDto } from './types';

const SECONDS_PER_HOUR = 3600;
const CRITICAL = 'critical';
const REAL_SENDER = 'smtp';
const STATES = new Set<string>(Object.values(MonitoringState));

export function toSystemStatus(raw: SystemStatusRaw): SystemStatusDto {
  const { withdrawals: w, monitoring: m } = raw;
  return {
    environment: raw.environment,
    commit: raw.commit,
    startedAt: raw.started_at,
    sendsEmail: raw.email_sender === REAL_SENDER,
    withdrawals: {
      maxAmount: w.max_amount,
      approvalThreshold: w.approval_threshold,
      operatorApprovalMax: w.operator_approval_max,
      walletCooldownHours: w.wallet_cooldown_seconds / SECONDS_PER_HOUR,
      requiredConfirmations: w.required_confirmations
    },
    // A state this admin does not know yet never reads as healthy
    monitoring: STATES.has(m.state) ? (m.state as MonitoringState) : MonitoringState.UNREACHABLE,
    alerts: m.alerts.map(({ severity, ...alert }) => ({
      ...alert,
      critical: severity === CRITICAL
    })),
    services: m.services,
    backupAt: m.backup_at,
    offsiteBackupAt: m.offsite_backup_at
  };
}
