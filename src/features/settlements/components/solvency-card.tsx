'use client';

import { Icons } from '@/components/icons';
import { Skeleton } from '@/components/ui/skeleton';
import { LoadErrorCard } from '@/components/zentrix/load-error';
import { ZNote } from '@/components/zentrix/primitives';
import { StatStrip } from '@/components/zentrix/stat-strip';
import { formatDecimal } from '@/lib/decimal';
import { hasFailed } from '@/lib/query-group';
import { useSolvency } from '../api/queries';
import type { SolvencyDto } from '../api/types';
import { MONEY_UNIT } from '../constants';
import { shortfall } from '../lib/money';

function Verdict({ data }: { data: SolvencyDto }) {
  if (data.covered) return null;
  return (
    <ZNote
      role='alert'
      className='border-z-warn-soft bg-z-warn-soft text-z-warn-text items-center font-semibold'
    >
      <Icons.alertCircle className='size-4 shrink-0' aria-hidden='true' />
      {data.vaultUsdt === undefined
        ? 'Chưa đọc được số dư vault nên chưa biết có đủ trả cho thành viên hay không.'
        : `Vault thiếu ${formatDecimal(shortfall(data.vaultUsdt, data.payableUsd))} USDT so với số thành viên có thể rút ngay.`}
    </ZNote>
  );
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
    <div className='flex flex-col gap-3'>
      <StatStrip
        ariaLabel='Khả năng chi trả'
        items={[
          {
            key: 'vault',
            label: 'Vault đang có',
            value: data.vaultUsdt === undefined ? 'Chưa đọc được' : formatDecimal(data.vaultUsdt),
            unit: data.vaultUsdt === undefined ? undefined : 'USDT',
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
      <Verdict data={data} />
    </div>
  );
}
