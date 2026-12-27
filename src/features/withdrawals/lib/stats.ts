import { formatAmount } from '@/lib/format-number';
import type { StatStripItem } from '@/components/zentrix/stat-strip';
import { WithdrawalTab, type WithdrawalView } from '../types';

const isSameDay = (a: Date, b: Date) => a.toDateString() === b.toDateString();

interface StatDef {
  tab: WithdrawalTab;
  label: string;
  highlight?: boolean;
  include: (row: WithdrawalView, now: Date) => boolean;
}

const STAT_DEFS: StatDef[] = [
  {
    tab: WithdrawalTab.REVIEW,
    label: 'Cần xem xét',
    highlight: true,
    include: (r) => r.tab === WithdrawalTab.REVIEW
  },
  {
    tab: WithdrawalTab.APPROVAL,
    label: 'Chờ duyệt',
    highlight: true,
    include: (r) => r.tab === WithdrawalTab.APPROVAL
  },
  {
    tab: WithdrawalTab.RUNNING,
    label: 'Đang chạy',
    include: (r) => r.tab === WithdrawalTab.RUNNING
  },
  {
    tab: WithdrawalTab.SUCCESS,
    label: 'Thành công hôm nay',
    include: (r, now) =>
      r.tab === WithdrawalTab.SUCCESS && !!r.settledAt && isSameDay(r.settledAt, now)
  },
  {
    tab: WithdrawalTab.FAILED,
    label: 'Thất bại đã hoàn',
    include: (r) => r.tab === WithdrawalTab.FAILED
  }
];

export function buildWithdrawalStats(rows: WithdrawalView[], now: Date): StatStripItem[] {
  return STAT_DEFS.map((def) => {
    const matched = rows.filter((row) => def.include(row, now));
    const total = matched.reduce((sum, row) => sum + row.amount, 0);
    return {
      key: def.tab,
      label: def.label,
      value: matched.length,
      unit: `· ${formatAmount(total)}`,
      highlight: def.highlight
    };
  });
}
