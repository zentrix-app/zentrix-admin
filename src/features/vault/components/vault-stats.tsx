import { Skeleton } from '@/components/ui/skeleton';
import { StatStrip, type StatStripItem } from '@/components/zentrix/stat-strip';
import { formatAmount } from '@/lib/format-number';
import type { VaultSnapshotDto } from '../api/types';
import { LOW_DAILY_SHARE, VAULT_ASSET } from '../constants';

const STAT_KEYS = ['status', 'available', 'max', 'daily', 'paid', 'fees'] as const;
const SKELETON = <Skeleton className='h-[31px] w-24' />;

function buildItems(v: VaultSnapshotDto): StatStripItem[] {
  const remaining = Number(v.remainingDaily);
  return [
    {
      key: 'status',
      label: 'Trạng thái',
      value: v.paused ? 'Tạm dừng' : 'Hoạt động',
      highlight: v.paused,
      valueClassName: v.paused ? 'text-z-down-text' : 'text-z-up-text'
    },
    {
      key: 'available',
      label: 'Quỹ khả dụng',
      value: formatAmount(v.available),
      unit: VAULT_ASSET
    },
    { key: 'max', label: 'Tối đa mỗi lệnh', value: formatAmount(v.maxPayout), unit: VAULT_ASSET },
    {
      key: 'daily',
      label: `Còn lại hôm nay / ${formatAmount(v.dailyLimit)}`,
      value: formatAmount(remaining),
      unit: VAULT_ASSET,
      highlight: remaining < Number(v.dailyLimit) * LOW_DAILY_SHARE
    },
    {
      key: 'paid',
      label: 'Đã chi từ trước tới nay',
      value: formatAmount(v.totalPaidOut),
      unit: VAULT_ASSET
    },
    { key: 'fees', label: 'Phí chờ rút', value: formatAmount(v.pendingFees), unit: VAULT_ASSET }
  ];
}

export function VaultStats({ snapshot }: { snapshot?: VaultSnapshotDto }) {
  const items = snapshot
    ? buildItems(snapshot)
    : STAT_KEYS.map((key) => ({ key, label: ' ', value: SKELETON }));
  return <StatStrip ariaLabel='Số liệu vault' items={items} />;
}
