import { describe, expect, it } from 'bun:test';
import { toSystemStatus } from '@/features/system/api/mapper';
import { MonitoringState } from '@/features/system/api/types';
import { systemIssues } from '@/features/system/utils/issues';
import type { SystemStatusRaw } from '@/lib/services/system.types';

const AT = '2027-01-01T00:00:00Z';
const healthy: SystemStatusRaw = {
  environment: 'production',
  commit: 'a'.repeat(40),
  started_at: AT,
  email_sender: 'smtp',
  withdrawals: {
    max_amount: '1000',
    approval_threshold: '100',
    operator_approval_max: '500',
    wallet_cooldown_seconds: 86_400,
    required_confirmations: 15
  },
  monitoring: {
    state: 'OK',
    alerts: [],
    services: [{ service: 'zentrix-broker-svc', up: true }],
    backup_at: AT,
    offsite_backup_at: AT
  }
};
const withMonitoring = (patch: Partial<SystemStatusRaw['monitoring']>): SystemStatusRaw => ({
  ...healthy,
  monitoring: { ...healthy.monitoring, ...patch }
});
const issuesOf = (raw: SystemStatusRaw) => systemIssues(toSystemStatus(raw));

describe('system status', () => {
  it('has nothing to do when all is well', () => {
    expect(issuesOf(healthy)).toEqual([]);
    expect(toSystemStatus(healthy).withdrawals.walletCooldownHours).toBe(24);
  });

  it('never reads missing monitoring as healthy', () => {
    const blank = { alerts: [], services: [], backup_at: null, offsite_backup_at: null };
    for (const state of ['UNREACHABLE', 'NOT_CONFIGURED', 'SOMETHING_NEW']) {
      const issues = issuesOf(withMonitoring({ ...blank, state }));
      // A backup of unknown state is not reported as missing
      expect(issues.map((i) => i.key)).toEqual(['monitoring']);
    }
    expect(toSystemStatus(withMonitoring({ state: 'SOMETHING_NEW' })).monitoring).toBe(
      MonitoringState.UNREACHABLE
    );
  });

  it('puts critical alerts first and keeps those without a summary readable', () => {
    const alert = { service: 's', since: AT };
    const issues = issuesOf(
      withMonitoring({
        offsite_backup_at: null,
        alerts: [
          { ...alert, name: 'DiskFilling', severity: 'warning', summary: '' },
          { ...alert, name: 'BackupFailed', severity: 'critical', summary: 'Backup failed' }
        ]
      })
    );
    expect(issues.map((i) => i.text).slice(0, 2)).toEqual(['Backup failed', 'DiskFilling']);
    expect(issues.map((i) => i.key)).toContain('offsite');
  });

  it('names a service that stopped answering before its alert fires', () => {
    const services = [
      { service: 'zentrix-broker-svc', up: false },
      { service: 'zentrix-api-public', up: true }
    ];
    const [issue] = issuesOf(withMonitoring({ services }));
    expect(issue).toMatchObject({ critical: true, text: 'Không trả lời: Nhận dữ liệu từ sàn.' });
  });

  it('says when emails only reach the log', () => {
    expect(issuesOf({ ...healthy, email_sender: 'mock' }).map((i) => i.key)).toEqual(['email']);
  });
});
