import type { ZTone } from '@/components/zentrix/primitives';
import { SettlementStatus, type SettlementDto } from './api/types';
import { canRelease } from './lib/money';

export const MONEY_UNIT = 'USD';
// Opens one settlement directly
export const SETTLEMENT_PARAM = 'settlement';
export const PAGE_EYEBROW = 'Số sàn phải trả cho Zentrix · kỳ tính theo ngày UTC';

export const SETTLEMENT_STATUS_META: Record<SettlementStatus, { label: string; tone: ZTone }> = {
  [SettlementStatus.OPEN]: { label: 'Chờ sàn trả', tone: 'warn' },
  [SettlementStatus.RELEASED]: { label: 'Đã giải ngân', tone: 'up' }
};

const PAID_META = { label: 'Đủ tiền, chờ giải ngân', tone: 'info' } as const;

// An open settlement can owe nothing after a clawback or a credit, and then waits for us rather than the broker
export const settlementMeta = (s: SettlementDto): { label: string; tone: ZTone } =>
  canRelease(s) ? PAID_META : SETTLEMENT_STATUS_META[s.status];
