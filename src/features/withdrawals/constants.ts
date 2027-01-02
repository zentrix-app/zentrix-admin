import type { ZTone } from '@/components/zentrix/primitives';
import { WithdrawalSource, WithdrawalStatus } from '@/features/wallet/api/types';
import { QueueReason } from '@/features/payout/api/types';
import { ChainState, RefundReason, UserTier, WithdrawalTab } from './types';

export const PAYOUT_ASSET = 'USDT';
// The block count comes from payout-svc's own setting
export const pageEyebrow = (requiredConfirmations?: number) =>
  requiredConfirmations
    ? `USDT trên BNB Chain · tự xác nhận khi đủ ${requiredConfirmations} block`
    : 'USDT trên BNB Chain';
export const ALL_FILTER = 'all';
// Opens one withdrawal directly
export const WITHDRAWAL_PARAM = 'withdrawal';
export const CSV_FILENAME = 'lenh-rut.csv';

export const STATUS_TAB: Record<WithdrawalStatus, WithdrawalTab> = {
  [WithdrawalStatus.NEEDS_REVIEW]: WithdrawalTab.REVIEW,
  [WithdrawalStatus.PENDING_APPROVAL]: WithdrawalTab.APPROVAL,
  [WithdrawalStatus.REQUESTED]: WithdrawalTab.RUNNING,
  [WithdrawalStatus.PENDING]: WithdrawalTab.RUNNING,
  [WithdrawalStatus.BROADCAST]: WithdrawalTab.RUNNING,
  [WithdrawalStatus.CONFIRMED]: WithdrawalTab.SUCCESS,
  [WithdrawalStatus.FAILED]: WithdrawalTab.FAILED
};

// Chain state shown for each withdrawal status
export const STATUS_CHAIN_STATE: Record<WithdrawalStatus, ChainState> = {
  [WithdrawalStatus.NEEDS_REVIEW]: ChainState.NOT_FOUND,
  [WithdrawalStatus.PENDING_APPROVAL]: ChainState.NOT_SENT,
  [WithdrawalStatus.REQUESTED]: ChainState.NOT_SENT,
  [WithdrawalStatus.PENDING]: ChainState.NOT_SENT,
  [WithdrawalStatus.BROADCAST]: ChainState.PENDING,
  [WithdrawalStatus.CONFIRMED]: ChainState.CONFIRMED,
  [WithdrawalStatus.FAILED]: ChainState.FAILED
};

export const TAB_LABEL: Record<WithdrawalTab, string> = {
  [WithdrawalTab.REVIEW]: 'Cần xem xét',
  [WithdrawalTab.APPROVAL]: 'Chờ duyệt',
  [WithdrawalTab.RUNNING]: 'Đang chạy',
  [WithdrawalTab.SUCCESS]: 'Thành công',
  [WithdrawalTab.FAILED]: 'Thất bại',
  [WithdrawalTab.ALL]: 'Tất cả'
};

export const TAB_ORDER: WithdrawalTab[] = [
  WithdrawalTab.REVIEW,
  WithdrawalTab.APPROVAL,
  WithdrawalTab.RUNNING,
  WithdrawalTab.SUCCESS,
  WithdrawalTab.FAILED,
  WithdrawalTab.ALL
];

// Tabs that show a count badge, as in the design
export const COUNTED_TABS = new Set([
  WithdrawalTab.REVIEW,
  WithdrawalTab.APPROVAL,
  WithdrawalTab.RUNNING
]);

export const TAB_TONE: Record<WithdrawalTab, ZTone> = {
  [WithdrawalTab.REVIEW]: 'warn',
  [WithdrawalTab.APPROVAL]: 'warn',
  [WithdrawalTab.RUNNING]: 'info',
  [WithdrawalTab.SUCCESS]: 'up',
  [WithdrawalTab.FAILED]: 'down',
  [WithdrawalTab.ALL]: 'neu'
};

export const CHAIN_TONE: Record<ChainState, ZTone> = {
  [ChainState.QUEUED]: 'warn',
  [ChainState.REFUSED]: 'warn',
  [ChainState.NOT_SENT]: 'neu',
  [ChainState.PENDING]: 'info',
  [ChainState.NOT_FOUND]: 'neu',
  [ChainState.CONFIRMED]: 'up',
  [ChainState.FAILED]: 'down'
};

export const CHAIN_LABEL: Record<ChainState, string> = {
  [ChainState.QUEUED]: 'Đang xếp hàng',
  [ChainState.REFUSED]: 'Gửi lỗi, chờ hoàn',
  [ChainState.NOT_SENT]: 'Chưa gửi',
  [ChainState.PENDING]: 'Đang chờ',
  [ChainState.NOT_FOUND]: 'Chưa thấy trên chain',
  [ChainState.CONFIRMED]: 'Đã xác nhận',
  [ChainState.FAILED]: 'Thất bại'
};

export const EXPLORER_LABEL: Record<ChainState, string> = {
  [ChainState.QUEUED]: 'Chưa có tx',
  [ChainState.REFUSED]: 'Chưa lên chain',
  [ChainState.NOT_SENT]: 'Chưa có tx',
  [ChainState.PENDING]: 'Đang chờ block',
  [ChainState.NOT_FOUND]: 'Không tìm thấy tx',
  [ChainState.CONFIRMED]: 'Thành công',
  [ChainState.FAILED]: 'Fail'
};

const QUEUE_REASON_LABEL = new Map<string, string>([
  [QueueReason.DAILY_LIMIT, 'Vault đã chi hết hạn mức trong ngày'],
  [QueueReason.VAULT_FUNDS, 'Vault không đủ USDT'],
  [QueueReason.VAULT_PAUSED, 'Vault đang tạm dừng']
]);

export const queueReasonLabel = (reason?: string): string =>
  (reason && QUEUE_REASON_LABEL.get(reason)) || 'Vault chưa chi được';

const SEND_ERROR_LABEL = new Map<string, string>([
  ['NO_GAS', 'Ví relayer không đủ BNB trả gas'],
  ['REJECTED', 'Node từ chối giao dịch']
]);

// Without an answer from the node the tx may still be on its way
export const isSendRefused = (error?: string | null): boolean =>
  !!error && SEND_ERROR_LABEL.has(error);

export const sendErrorLabel = (error: string): string =>
  SEND_ERROR_LABEL.get(error) ?? 'Node không trả lời, chưa rõ đã nhận hay chưa';

export const TIER_OPTIONS: UserTier[] = [UserTier.F0, UserTier.F1, UserTier.F2];

export const REFUND_REASON_LABEL: Record<RefundReason, string> = {
  [RefundReason.DROPPED]: 'Tx không lên chain (dropped)',
  [RefundReason.CHAIN_FAIL]: 'Tx báo Fail trên BscScan',
  [RefundReason.PRE_BROADCAST]: 'Lỗi trước khi gửi'
};

export const SOURCE_LABEL: Record<WithdrawalSource, string> = {
  [WithdrawalSource.MANUAL]: 'Người dùng tạo',
  [WithdrawalSource.AUTO]: 'Tự động'
};

export const REFUND_REASONS = Object.values(RefundReason);

// Skeleton rows while wallet-svc history loads
export const LOADING_ROW_COUNT = 4;

export interface EmptyCopy {
  title: string;
  hint: string;
}

export const EMPTY_COPY: Record<WithdrawalTab, EmptyCopy> = {
  [WithdrawalTab.REVIEW]: {
    title: 'Không có lệnh cần xem xét',
    hint: 'Lệnh chỉ vào đây khi tự xác nhận không được. Các lệnh khác vẫn đang tự chạy.'
  },
  [WithdrawalTab.APPROVAL]: {
    title: 'Không có lệnh chờ duyệt',
    hint: 'Khi tổng rút trong 24 giờ của một người vượt ngưỡng, lệnh dừng ở đây cho tới khi được duyệt, kể cả lệnh nhỏ.'
  },
  [WithdrawalTab.RUNNING]: {
    title: 'Không có lệnh đang chạy',
    hint: 'Lệnh mới tạo và lệnh đang chờ block sẽ hiện ở đây.'
  },
  [WithdrawalTab.SUCCESS]: {
    title: 'Chưa có lệnh thành công',
    hint: 'Lệnh đủ số block xác nhận được tự chuyển sang Thành công.'
  },
  [WithdrawalTab.FAILED]: {
    title: 'Không có lệnh thất bại',
    hint: 'Lệnh đã hoàn tiền cho người rút sẽ hiện ở đây.'
  },
  [WithdrawalTab.ALL]: {
    title: 'Chưa có lệnh rút nào',
    hint: 'Lệnh rút từ ví người dùng sẽ hiện ở đây.'
  }
};

export const FILTERED_EMPTY_COPY: EmptyCopy = {
  title: 'Không có lệnh rút nào khớp bộ lọc',
  hint: 'Thử bỏ bớt từ khoá, sàn hoặc cấp.'
};
