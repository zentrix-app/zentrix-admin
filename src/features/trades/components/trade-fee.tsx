import { FeeSplit } from '@/features/platform-fee/components/fee-split';
import { toMicro, ZERO_MICRO } from '@/lib/decimal';
import { TradeStatus, TradeType, type TradeDto } from '../api/types';

// Zentrix's part of a trade; nothing for admins whose response does not have it
export function TradeFee({ trade: t }: { trade: TradeDto }) {
  // The fee is taken when the trade is split
  if (t.platformFeeUsd === undefined || t.status !== TradeStatus.PROCESSED) return null;
  const clawback = t.type === TradeType.CLAWBACK;
  const recalled = t.shares?.some((s) => toMicro(s.recalledUsd) !== ZERO_MICRO);
  return (
    <section aria-label='Phí Zentrix' className='text-[12px]'>
      <FeeSplit
        grossUsd={t.rebateUsd}
        feeUsd={t.platformFeeUsd}
        feeLabel={clawback ? 'Zentrix hoàn phí' : 'Phí Zentrix'}
        restLabel={clawback ? 'Trừ vào thành viên' : undefined}
        note={recalled ? 'Hai số này là lúc chia, chưa trừ phần sàn thu hồi sau đó.' : undefined}
      />
    </section>
  );
}
