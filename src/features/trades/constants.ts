import type { ZTone } from '@/components/zentrix/primitives';
import { ADMIN_ROUTES } from '@/config/admin-nav-config';
import { TradeStatus, TradeType } from './api/types';
import { TradeState } from './lib/trade-state';

export const PAGE_EYEBROW = 'Lệnh sàn báo và hoa hồng đã chia cho từng người · giờ Việt Nam';
export const SEARCH_PARAM = 'q';
// Opens one trade of the list directly
export const TRADE_PARAM = 'trade';
export const SEARCH_PLACEHOLDER = 'Mã lệnh, tài khoản MT, tên hoặc email';
export const SEARCH_DELAY_MS = 300;
export const MONEY_UNIT = 'USD';
// The broker reported the account before telling whose it is
export const UNKNOWN_TRADER = 'Chưa rõ chủ';

export const TYPE_LABEL: Record<TradeType, string> = {
  [TradeType.TRADE]: 'Lệnh',
  [TradeType.CLAWBACK]: 'Thu hồi'
};

// Nothing writes FAILED today, so it is not offered as a filter
export const STATUS_OPTIONS = [
  { value: TradeStatus.PENDING, label: 'Chờ xếp nhánh' },
  { value: TradeStatus.PROCESSED, label: 'Đã chia' }
];

interface TradeStateMeta {
  label: string;
  tone: ZTone;
  // What it means for the member who asks about the trade
  note?: string;
}

export const TRADE_STATE_META: Record<TradeState, TradeStateMeta> = {
  [TradeState.WAITING]: {
    label: 'Chờ xếp nhánh',
    tone: 'warn',
    note: 'Sàn chưa báo khách này thuộc nhánh nào, nên chưa chia cho ai. Hệ thống tự chia khi sàn báo.'
  },
  [TradeState.HELD]: {
    label: 'Chờ đối soát',
    tone: 'info',
    note: 'Hoa hồng đã ghi nhận nhưng chưa rút được. Tiền vào số dư khả dụng khi kỳ đối soát có lệnh này được duyệt giải ngân.'
  },
  [TradeState.RELEASED]: { label: 'Đã vào ví', tone: 'up' },
  [TradeState.RECALLED]: {
    label: 'Đã thu hồi',
    tone: 'down',
    note: 'Sàn đã thu hồi toàn bộ hoa hồng của lệnh này.'
  },
  [TradeState.DEDUCTED]: {
    label: 'Đã trừ',
    tone: 'down',
    note: 'Khoản sàn thu hồi của một lệnh trước đó, trừ theo đúng tỷ lệ đã chia.'
  },
  [TradeState.UNPAID]: {
    label: 'Không có hoa hồng',
    tone: 'neu',
    note: 'Sàn không trả hoa hồng cho lệnh này.'
  },
  [TradeState.FEE_ONLY]: {
    label: 'Chỉ có phí Zentrix',
    tone: 'neu',
    note: 'Phí Zentrix bằng toàn bộ số sàn trả, nên F0, F1, F2 không có phần ở lệnh này.'
  },
  [TradeState.RECORDED]: { label: 'Đã ghi nhận', tone: 'neu' },
  [TradeState.FAILED]: { label: 'Lỗi xử lý', tone: 'down' }
};

// Trades matching a ticket, an account or a person
export const tradesHref = (search: string): string =>
  `${ADMIN_ROUTES.trades}?${new URLSearchParams({ [SEARCH_PARAM]: search })}`;
