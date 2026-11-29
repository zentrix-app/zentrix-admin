'use client';

import { formatAmount } from '@/lib/format-number';
import { inScope, useTenantScope } from '../../tenant-scope';
import { HealthLevel, TenantStatus, type TenantDto } from '../../api/types';
import { COMMISSION_30D_LABEL } from '../../constants';
import { KpiStrip, KpiTone, type KpiStripItem } from '../shared/kpi-strip';
import { TenantListCard } from './tenant-list-card';

const PROBLEM_LEVELS = new Set([HealthLevel.WARN, HealthLevel.DOWN]);

// Live tenants with a degraded SSO, webhook or statement signal
function hasConnectionIssue(t: TenantDto): boolean {
  return (
    t.status !== TenantStatus.SETUP &&
    [t.sso, t.webhook, t.statement].some((s) => PROBLEM_LEVELS.has(s.level))
  );
}

function buildStats(tenants: TenantDto[]): KpiStripItem[] {
  const count = (status: TenantStatus) => tenants.filter((t) => t.status === status).length;
  const commission = tenants.reduce((sum, t) => sum + (t.commission30dUsd ?? 0), 0);
  return [
    { key: 'active', label: 'Đang hoạt động', value: count(TenantStatus.ACTIVE) },
    {
      key: 'setup',
      label: 'Đang thiết lập',
      value: count(TenantStatus.SETUP),
      tone: KpiTone.INFO
    },
    { key: 'commission', label: COMMISSION_30D_LABEL, value: formatAmount(commission) },
    {
      key: 'issues',
      label: 'Kết nối có vấn đề',
      value: tenants.filter(hasConnectionIssue).length,
      tone: KpiTone.WARN
    }
  ];
}

export function TenantsOverview({ tenants }: { tenants: TenantDto[] }) {
  const { scope } = useTenantScope();
  const scoped = tenants.filter((t) => inScope(scope, t.code));
  return (
    <>
      <KpiStrip ariaLabel='Số liệu' items={buildStats(scoped)} />
      <TenantListCard tenants={scoped} />
    </>
  );
}
