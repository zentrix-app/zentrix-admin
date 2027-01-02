import { formatDecimal, toMicro } from '@/lib/decimal';
import { sharesTotal } from '@/lib/role-shares';
import { SettlementStatus, type SettlementDto } from '../api/types';
import { MONEY_UNIT } from '../constants';
import { isPositive } from './money';

// Why the money that reaches members' wallets is not what the settlement leaves them; undefined when nothing explains it
export function releaseNote(settlement: SettlementDto): string | undefined {
  const { status, expectedUsd, shares, release } = settlement;
  const due = shares ? sharesTotal(shares) : expectedUsd;
  if (!release || toMicro(release.amountUsd) === toMicro(due)) return undefined;
  const reasons = [
    isPositive(release.alreadyAvailableUsd) &&
      `${formatDecimal(release.alreadyAvailableUsd)} là hoa hồng cũ, đã khả dụng từ trước`,
    isPositive(release.recalledUsd) &&
      `${formatDecimal(release.recalledUsd)} là tiền thu hồi của lệnh đã giải ngân, đã trừ vào ví từ trước`
  ].filter(Boolean);
  if (!reasons.length) return undefined;
  const verb = status === SettlementStatus.RELEASED ? 'Đã chuyển' : 'Khi giải ngân, chuyển';
  return `${verb} ${formatDecimal(release.amountUsd)} ${MONEY_UNIT} vào ví thành viên, khác số đã chia: ${reasons.join('; ')}.`;
}
