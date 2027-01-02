import { Icons } from '@/components/icons';
import { ZNote } from '@/components/zentrix/primitives';
import { StatStrip } from '@/components/zentrix/stat-strip';
import { formatDecimal, toMicro, ZERO_MICRO } from '@/lib/decimal';
import type { PlatformWalletDto } from '../api/types';
import { MONEY_UNIT } from '../constants';

export function PlatformWalletSummary({ wallet: w }: { wallet: PlatformWalletDto }) {
  const negative = (toMicro(w.balanceUsd) ?? ZERO_MICRO) < ZERO_MICRO;
  return (
    <div className='flex flex-col gap-3'>
      <StatStrip
        stacked
        ariaLabel='Số dư ví Zentrix'
        items={[
          {
            key: 'balance',
            label: negative ? 'Số dư, đang âm' : 'Số dư',
            value: formatDecimal(w.balanceUsd),
            unit: MONEY_UNIT,
            highlight: negative,
            valueClassName: negative ? 'text-z-down-text' : undefined
          },
          {
            key: 'held',
            label: 'Chờ đối soát',
            value: formatDecimal(w.heldUsd),
            unit: MONEY_UNIT
          },
          {
            key: 'earned',
            label: 'Tổng đã thu',
            value: formatDecimal(w.earnedUsd),
            unit: MONEY_UNIT
          },
          {
            key: 'transferred',
            label: 'Tổng đã chuyển',
            value: formatDecimal(w.transferredUsd),
            unit: MONEY_UNIT
          }
        ]}
      />
      {negative ? (
        <ZNote role='alert' className='border-z-warn-soft bg-z-warn-soft text-z-warn-text'>
          <Icons.alertCircle className='size-4 shrink-0' aria-hidden='true' />
          <span className='min-w-0'>
            Ví âm vì sàn thu hồi hoa hồng sau khi phí của các lệnh đó đã được chuyển khỏi treasury.
            Phí của các kỳ giải ngân sau sẽ tự bù. Chưa ghi được lần chuyển mới cho tới khi số dư
            lớn hơn 0.
          </span>
        </ZNote>
      ) : (
        <p className='text-z-muted m-0 text-[12px]'>
          Số dư = tổng đã thu − tổng đã chuyển. Phí chờ đối soát vào số dư khi kỳ của lệnh được giải
          ngân. Tổng đã thu đã trừ phần phí hoàn khi sàn thu hồi.
        </p>
      )}
    </div>
  );
}
