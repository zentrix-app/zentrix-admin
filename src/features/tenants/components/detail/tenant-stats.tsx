import { formatAmount } from '@/lib/format-number';
import type { TenantDto } from '../../api/types';
import { KpiStrip, KpiTone, type KpiStripItem } from '../shared/kpi-strip';

const withdrawalHint = (t: TenantDto): string =>
  [
    t.runningWithdrawalUsdt > 0 && `${formatAmount(t.runningWithdrawalUsdt)} USDT`,
    t.pendingApprovalCount > 0 && `${t.pendingApprovalCount} chờ duyệt`,
    t.reviewWithdrawalCount > 0 && `${t.reviewWithdrawalCount} cần xem xét`
  ]
    .filter(Boolean)
    .join(' · ');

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
      // The card below tells the 30-day figure, when the backend sends one
      hint: t.commission30d ? 'USD' : `USD · 30 ngày ${formatAmount(t.commission30dUsd)}`
    },
    {
      key: 'withdrawals',
      label: 'Rút đang chạy',
      value: t.runningWithdrawalCount,
      hint: withdrawalHint(t),
      tone: t.pendingApprovalCount + t.reviewWithdrawalCount > 0 ? KpiTone.WARN : KpiTone.DEFAULT
    },
    {
      key: 'unlinked',
      label: 'Trader chưa liên kết',
      value: t.unlinkedCount,
      hint: t.unownedAccountCount > 0 && `${t.unownedAccountCount} tài khoản MT chưa có chủ`,
      tone: t.unlinkedCount + t.unownedAccountCount > 0 ? KpiTone.WARN : KpiTone.DEFAULT
    }
  ];
}

export function TenantStats({ tenant }: { tenant: TenantDto }) {
  return <KpiStrip ariaLabel='Số liệu sàn' items={buildStats(tenant)} />;
}
