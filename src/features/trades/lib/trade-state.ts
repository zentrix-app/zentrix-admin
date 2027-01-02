import { toMicro, ZERO_MICRO } from '@/lib/decimal';
import { MemberLevel } from '@/features/members/api/types';
import { TradeStatus, TradeType, type TradeDto } from '../api/types';

// Where the commission of a trade is now
export enum TradeState {
  WAITING = 'WAITING',
  HELD = 'HELD',
  RELEASED = 'RELEASED',
  RECALLED = 'RECALLED',
  // A clawback row, already taken from the members
  DEDUCTED = 'DEDUCTED',
  UNPAID = 'UNPAID',
  // The platform fee took the whole rebate
  FEE_ONLY = 'FEE_ONLY',
  // Split, but the backend does not say how
  RECORDED = 'RECORDED',
  FAILED = 'FAILED'
}

// A split without shares; only super admins learn that the platform fee is the reason
function emptySplit({ rebateUsd, platformFeeUsd }: TradeDto): TradeState {
  if (toMicro(rebateUsd) === ZERO_MICRO) return TradeState.UNPAID;
  return platformFeeUsd === undefined ? TradeState.RECORDED : TradeState.FEE_ONLY;
}

export function tradeState(trade: TradeDto): TradeState {
  const { status, type, shares } = trade;
  if (status === TradeStatus.PENDING) return TradeState.WAITING;
  if (status === TradeStatus.FAILED) return TradeState.FAILED;
  if (type === TradeType.CLAWBACK) return TradeState.DEDUCTED;
  if (!shares) return TradeState.RECORDED;
  if (!shares.length) return emptySplit(trade);
  const left = shares.filter((s) => toMicro(s.amountUsd) !== toMicro(s.recalledUsd));
  if (!left.length) return TradeState.RECALLED;
  return left.some((s) => s.held) ? TradeState.HELD : TradeState.RELEASED;
}

// Why somebody in the branch got nothing; only members with a share are listed, so the gap needs words
export function splitGapNote(trade: TradeDto): string | undefined {
  const { shares, f1Name, r1Pct, r2Pct, traderRole, type } = trade;
  if (!shares?.length || type === TradeType.CLAWBACK) return undefined;
  const paid = new Set(shares.map((s) => s.role));
  if (!paid.has(MemberLevel.F1) && !paid.has(MemberLevel.F2)) {
    if (!f1Name) return 'Lệnh không thuộc nhánh đại lý F1 nào, nên F0 giữ toàn bộ.';
    return r1Pct === null
      ? `F0 chưa đặt R1 cho ${f1Name} lúc lệnh đóng, nên F0 giữ toàn bộ.`
      : `R1 của ${f1Name} lúc lệnh đóng là ${r1Pct}%, nên F0 giữ toàn bộ.`;
  }
  if (traderRole !== MemberLevel.F2 || paid.has(MemberLevel.F2)) return undefined;
  return r2Pct === null
    ? `${f1Name ?? 'F1'} chưa đặt R2 lúc lệnh đóng, nên trader không có phần.`
    : `R2 lúc lệnh đóng là ${r2Pct}%, nên trader không có phần.`;
}
