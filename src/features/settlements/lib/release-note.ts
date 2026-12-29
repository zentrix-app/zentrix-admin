import { formatDecimal, toMicro } from '@/lib/decimal';
import { SettlementStatus, type SettlementDto } from '../api/types';
import { MONEY_UNIT } from '../constants';
import { isPositive } from './money';

// Why the money that reaches members' wallets is not the amount the broker owes; undefined when both are equal
export function releaseNote({ status, expectedUsd, release }: SettlementDto): string | undefined {
  if (!release || toMicro(release.amountUsd) === toMicro(expectedUsd)) return undefined;
  const reasons = [
    isPositive(release.alreadyAvailableUsd) &&
      `${formatDecimal(release.alreadyAvailableUsd)} là hoa hồng cũ, đã khả dụng từ trước`,
    isPositive(release.recalledUsd) &&
      `${formatDecimal(release.recalledUsd)} là tiền thu hồi của lệnh đã giải ngân, đã trừ vào ví từ trước`
  ].filter(Boolean);
  const verb = status === SettlementStatus.RELEASED ? 'Đã chuyển' : 'Khi giải ngân, chuyển';
  return `${verb} ${formatDecimal(release.amountUsd)} ${MONEY_UNIT} vào ví thành viên, khác tổng phải trả: ${reasons.join('; ')}.`;
}
