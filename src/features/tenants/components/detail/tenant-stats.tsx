import { formatAmount } from '@/lib/format-number';
import type { TenantDto } from '../../api/types';
import { KpiStrip, KpiTone, type KpiStripItem } from '../shared/kpi-strip';

function buildStats(t: TenantDto): KpiStripItem[] {
  return [
    {
      key: 'members',
      label: 'Thành viên',
      value: t.memberCount,
      hint: `${t.f1Count} F1 · ${t.f2Count} F2`
    },
    {
      key: 'commission',
      label: 'Hoa hồng tháng này',
      value: formatAmount(t.monthCommissionUsd),
      hint: `USD · 30 ngày ${formatAmount(t.commission30dUsd)}`
    },
    {
      key: 'withdrawals',
      label: 'Rút đang chạy',
      value: t.runningWithdrawalCount,
      hint: `${formatAmount(t.runningWithdrawalUsdt)} USDT · ${t.pendingApprovalCount} chờ duyệt · ${t.reviewWithdrawalCount} cần xem xét`,
      tone: t.pendingApprovalCount + t.reviewWithdrawalCount > 0 ? KpiTone.WARN : KpiTone.DEFAULT
    },
    {
      key: 'unlinked',
      label: 'Chưa liên kết',
      value: t.unlinkedCount,
      hint: `trader · ${t.unownedAccountCount} tài khoản MT chưa có chủ`,
      tone: t.unlinkedCount + t.unownedAccountCount > 0 ? KpiTone.WARN : KpiTone.DEFAULT
    }
  ];
}

export function TenantStats({ tenant }: { tenant: TenantDto }) {
  return <KpiStrip ariaLabel='Số liệu sàn' items={buildStats(tenant)} />;
}
