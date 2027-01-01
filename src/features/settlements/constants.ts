import type { ZTone } from '@/components/zentrix/primitives';
import {
  DepositStatus,
  SettlementMode,
  SettlementSource,
  SettlementStatus,
  type SettlementDto
} from './api/types';
import { canRelease } from './lib/money';

export const MONEY_UNIT = 'USD';
// Opens one settlement directly
export const SETTLEMENT_PARAM = 'settlement';
export const PAGE_EYEBROW = 'Số sàn phải trả cho Zentrix · kỳ tính theo ngày UTC';

export const SETTLEMENT_STATUS_META: Record<SettlementStatus, { label: string; tone: ZTone }> = {
  [SettlementStatus.OPEN]: { label: 'Chờ sàn trả', tone: 'warn' },
  [SettlementStatus.RELEASED]: { label: 'Đã giải ngân', tone: 'up' }
};

const PAID_META = { label: 'Đủ tiền, chờ duyệt', tone: 'info' } as const;

// An open settlement can owe nothing after a clawback or a credit, and then waits for us rather than the broker
export const settlementMeta = (s: SettlementDto): { label: string; tone: ZTone } =>
  canRelease(s) ? PAID_META : SETTLEMENT_STATUS_META[s.status];

export const SETTLEMENT_SOURCE_LABEL: Record<SettlementSource, string> = {
  [SettlementSource.MANUAL]: 'Quản trị viên tạo',
  [SettlementSource.SCHEDULE]: 'Tự động theo lịch',
  [SettlementSource.REALTIME]: 'Realtime, tự giải ngân'
};

const SCHEDULED_NOTE = 'từ 11:00 giờ Việt Nam. Bạn vẫn duyệt giải ngân.';

export const SETTLEMENT_MODE_META: Record<
  SettlementMode,
  { label: string; tone: ZTone; description: string }
> = {
  [SettlementMode.MANUAL]: {
    label: 'Thủ công',
    tone: 'neu',
    description: 'Quản trị viên tự tạo kỳ và duyệt giải ngân.'
  },
  [SettlementMode.DAILY]: {
    label: 'Hằng ngày',
    tone: 'info',
    description: `Tự tạo kỳ sau mỗi ngày UTC, ${SCHEDULED_NOTE}`
  },
  [SettlementMode.WEEKLY]: {
    label: 'Hằng tuần',
    tone: 'info',
    description: `Tự tạo kỳ sau mỗi tuần (thứ Hai đến Chủ nhật, UTC), ${SCHEDULED_NOTE}`
  },
  [SettlementMode.MONTHLY]: {
    label: 'Hằng tháng',
    tone: 'info',
    description: `Tự tạo kỳ sau mỗi tháng UTC, ${SCHEDULED_NOTE}`
  },
  [SettlementMode.REALTIME]: {
    label: 'Realtime',
    tone: 'pri',
    description:
      'USDT của sàn về đủ cho các lệnh cũ nhất là tự giải ngân ngay, không ai duyệt. Sàn trả trước thì giải ngân mỗi 5 phút.'
  }
};

export const DEPOSIT_STATUS_META: Record<DepositStatus, { label: string; tone: ZTone }> = {
  [DepositStatus.UNKNOWN]: { label: 'Chưa rõ sàn', tone: 'warn' },
  [DepositStatus.WAITING]: { label: 'Chưa dùng hết', tone: 'info' },
  [DepositStatus.USED]: { label: 'Đã dùng hết', tone: 'up' },
  [DepositStatus.IGNORED]: { label: 'Đã bỏ qua', tone: 'neu' }
};

// Deposits that belong to a broker; the other statuses exist only in the list of every broker
export const TENANT_DEPOSIT_STATUSES: readonly DepositStatus[] = [
  DepositStatus.WAITING,
  DepositStatus.USED
];
