export interface SystemAlertRaw {
  name: string;
  severity: string;
  service: string;
  summary: string;
  since: string;
}

export interface SystemStatusRaw {
  environment: string;
  // Empty for a local build
  commit: string;
  started_at: string;
  email_sender: string;
  withdrawals: {
    max_amount: string;
    approval_threshold: string;
    operator_approval_max: string;
    wallet_cooldown_seconds: number;
    required_confirmations: number;
  };
  monitoring: {
    state: string;
    alerts: SystemAlertRaw[];
    services: { service: string; up: boolean }[];
    backup_at: string | null;
    offsite_backup_at: string | null;
  };
}
