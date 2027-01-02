import { FeeSplit } from '@/features/platform-fee/components/fee-split';
import { toMicro, ZERO_MICRO } from '@/lib/decimal';
import { SettlementStatus, type SettlementDto } from '../api/types';
import { isPositive } from '../lib/money';

const RECALLED_NOTE =
  'Phí hoàn cho lệnh đã giải ngân trước đây đã trừ vào ví Zentrix từ lúc sàn thu hồi.';

// Zentrix's part of a settlement; nothing for admins whose response does not have it
export function SettlementFee({ settlement: s }: { settlement: SettlementDto }) {
  if (s.platformFeeUsd === undefined) return null;
  // Recalls of trades released earlier can give back more fee than this settlement brings
  const negative = (toMicro(s.platformFeeUsd) ?? ZERO_MICRO) < ZERO_MICRO;
  const recalled = negative || (!!s.release && isPositive(s.release.recalledUsd));
  const paidIn = s.status === SettlementStatus.RELEASED ? 'đã vào ví' : 'vào ví khi giải ngân';
  return (
    <FeeSplit
      grossUsd={s.expectedUsd}
      feeUsd={s.platformFeeUsd}
      feeLabel={recalled ? 'Phí Zentrix, đã trừ phí hoàn' : `Phí Zentrix, ${paidIn}`}
      note={recalled ? RECALLED_NOTE : undefined}
    />
  );
}
