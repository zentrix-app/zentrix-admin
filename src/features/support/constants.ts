import type { ZTone } from '@/components/zentrix/primitives';
import { ADMIN_ROUTES } from '@/config/admin-nav-config';
import { tradesHref } from '@/features/trades/constants';
import { WITHDRAWAL_PARAM } from '@/features/withdrawals/constants';
import { apiErrorMessage } from '@/lib/api-error';
import { isConflict } from '@/lib/services/base.service';
import { TicketCategory, TicketStatus } from './api/types';

export const TICKET_PARAM = 'ticket';
// Same limit as the backend column
export const MESSAGE_MAX = 4000;

export const TICKET_STATUS_META: Record<TicketStatus, { label: string; tone: ZTone }> = {
  [TicketStatus.OPEN]: { label: 'Chờ trả lời', tone: 'warn' },
  [TicketStatus.ANSWERED]: { label: 'Đã trả lời', tone: 'up' },
  [TicketStatus.CLOSED]: { label: 'Đã đóng', tone: 'neu' }
};

export const EMPTY_COPY: Record<TicketStatus, string> = {
  [TicketStatus.OPEN]: 'Không có yêu cầu nào chờ trả lời.',
  [TicketStatus.ANSWERED]: 'Không có yêu cầu nào đang chờ thành viên phản hồi.',
  [TicketStatus.CLOSED]: 'Chưa có yêu cầu nào đã đóng.'
};

export const EMPTY_CATEGORY_COPY = 'Không có yêu cầu nào thuộc chủ đề này.';

const CATEGORY_LABEL = new Map<string, string>([
  [TicketCategory.WITHDRAWAL, 'Rút tiền'],
  [TicketCategory.COMMISSION, 'Hoa hồng'],
  [TicketCategory.ACCOUNT, 'Tài khoản'],
  [TicketCategory.FEEDBACK, 'Góp ý / Báo lỗi'],
  [TicketCategory.OTHER, 'Khác']
]);

export const categoryLabel = (category: string): string => CATEGORY_LABEL.get(category) ?? category;

export const CATEGORY_OPTIONS = Object.values(TicketCategory).map((value) => ({
  value,
  label: categoryLabel(value)
}));

const UUID_RE = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

// Members quote a withdrawal id, which is a UUID, or a broker's trade ticket
export const referenceHref = (reference: string): string =>
  UUID_RE.test(reference)
    ? `${ADMIN_ROUTES.withdrawals}?${new URLSearchParams({ [WITHDRAWAL_PARAM]: reference })}`
    : tradesHref(reference);

export const supportErrorText = (err: unknown, fallback: string): string =>
  isConflict(err) ? `${fallback}: yêu cầu này đã đóng` : apiErrorMessage(err, fallback);
