export enum MonitoringState {
  OK = 'OK',
  NOT_CONFIGURED = 'NOT_CONFIGURED',
  UNREACHABLE = 'UNREACHABLE'
}

export interface SystemAlertDto {
  name: string;
  critical: boolean;
  service: string;
  summary: string;
  since: string;
}

export interface ServiceProbeDto {
  service: string;
  up: boolean;
}

export interface SystemStatusDto {
  environment: string;
  commit: string;
  startedAt: string;
  sendsEmail: boolean;
  withdrawals: {
    maxAmount: string;
    approvalThreshold: string;
    operatorApprovalMax: string;
    walletCooldownHours: number;
    requiredConfirmations: number;
  };
  monitoring: MonitoringState;
  // Empty unless monitoring is OK, which does not mean that all is well
  alerts: SystemAlertDto[];
  services: ServiceProbeDto[];
  backupAt: string | null;
  offsiteBackupAt: string | null;
}
