import { StatementStatus } from '@/features/tenants/api/types';
import type { StatStripItem as StatItem } from '@/components/zentrix/stat-strip';
import type { StatementRow } from '../types';
import { formatNextPull } from './format';

const countBy = (rows: StatementRow[], status: StatementStatus) =>
  rows.filter((row) => row.status === status).length;

export function buildStatementStats(
  rows: StatementRow[],
  singleTenant: boolean,
  now: Date,
  pullHourUtc?: number
): StatItem[] {
  return [
    {
      key: 'processed',
      label: 'Đã xử lý',
      value: countBy(rows, StatementStatus.PROCESSED),
      unit: `/ ${rows.length} ${singleTenant ? 'ngày' : 'sao kê'}`
    },
    {
      key: 'partial',
      label: 'Một phần',
      value: countBy(rows, StatementStatus.PARTIAL),
      valueClassName: 'text-z-warn'
    },
    {
      key: 'failed',
      label: 'Thất bại',
      value: countBy(rows, StatementStatus.FAILED),
      valueClassName: 'text-z-down'
    },
    {
      key: 'next',
      label: 'Lần kéo tiếp theo',
      value: pullHourUtc === undefined ? '—' : formatNextPull(now, pullHourUtc),
      unit: pullHourUtc === undefined ? undefined : 'giờ VN',
      valueClassName: 'text-[20px]'
    }
  ];
}
