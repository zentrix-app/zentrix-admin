'use client';

import { Skeleton } from '@/components/ui/skeleton';
import { LoadErrorCard } from '@/components/zentrix/load-error';
import { StatStrip } from '@/components/zentrix/stat-strip';
import { formatDecimal } from '@/lib/decimal';
import { hasFailed } from '@/lib/query-group';
import { useSolvency } from '../api/queries';
import type { SolvencyDto } from '../api/types';
import { MONEY_UNIT } from '../constants';
import { vaultShortage } from '../lib/money';

function vaultNote(data: SolvencyDto): string | undefined {
  if (data.covered) return undefined;
  const shortage = vaultShortage(data);
  return shortage === undefined ? 'chưa biết có đủ trả không' : `thiếu ${formatDecimal(shortage)}`;
}

// Whether the payout vault can cover what members may withdraw today
export function SolvencyCard() {
  const query = useSolvency();
  const { data } = query;
  if (hasFailed(query)) {
    return <LoadErrorCard title='Không tải được khả năng chi trả' query={query} />;
  }
  if (!data) return <Skeleton className='h-[104px] w-full rounded-[20px]' />;
  return (
    <StatStrip
      ariaLabel='Khả năng chi trả'
      items={[
        {
          key: 'vault',
          label: 'Vault đang có',
          value: data.vaultUsdt === undefined ? 'Chưa đọc được' : formatDecimal(data.vaultUsdt),
          unit: data.vaultUsdt === undefined ? undefined : 'USDT',
          note: vaultNote(data),
          highlight: !data.covered,
          valueClassName: data.vaultUsdt === undefined ? 'text-[20px]' : undefined
        },
        {
          key: 'payable',
          label: 'Thành viên có thể rút ngay',
          value: formatDecimal(data.payableUsd),
          unit: MONEY_UNIT
        },
        {
          key: 'held',
          label: 'Hoa hồng chờ đối soát',
          value: formatDecimal(data.heldUsd),
          unit: MONEY_UNIT
        },
        {
          key: 'owed',
          label: 'Các sàn còn nợ',
          value: formatDecimal(data.owedByBrokersUsd),
          unit: MONEY_UNIT
        }
      ]}
    />
  );
}
