import { formatAmount } from '@/lib/format-number';
import type { TenantDto } from '../../api/types';
import { COMMISSION_PERIOD_LABEL, EMPTY_VALUE } from '../../constants';
import { KpiStrip, KpiTone, type KpiStripItem } from '../shared/kpi-strip';

type Format = (v: number) => string;

const orDash = (value: number | undefined, format: Format = String) =>
  value === undefined ? EMPTY_VALUE : format(value);

function buildStats(t: TenantDto): KpiStripItem[] {
  return [
    {
      key: 'members',
      label: 'Thành viên',
      value: orDash(t.memberCount),
      hint: `${orDash(t.f1Count)} F1 · ${orDash(t.f2Count)} F2`
    },
    {
      key: 'commission',
      label: `Hoa hồng ${COMMISSION_PERIOD_LABEL}`,
      value: orDash(t.monthCommissionUsd, formatAmount),
      hint: 'USD sàn trả'
    },
    {
      key: 'withdrawals',
      label: 'Rút đang chạy',
      value: orDash(t.runningWithdrawalCount),
      hint: `${orDash(t.runningWithdrawalUsdt, formatAmount)} USDT`
    },
    {
      key: 'unlinked',
      label: 'Chưa liên kết',
      value: orDash(t.unlinkedCount),
      hint: 'trader · F0 giữ 100%',
      tone: (t.unlinkedCount ?? 0) > 0 ? KpiTone.WARN : KpiTone.DEFAULT
    }
  ];
}

export function TenantStats({ tenant }: { tenant: TenantDto }) {
  return <KpiStrip ariaLabel='Số liệu sàn' items={buildStats(tenant)} />;
}
