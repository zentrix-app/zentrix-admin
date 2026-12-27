import type { ZTone } from '@/components/zentrix/primitives';
import { apiErrorMessage } from '@/lib/api-error';
import { isConflict } from '@/lib/services/base.service';
import { TicketStatus } from './api/types';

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

const CATEGORY_LABEL = new Map<string, string>([
  ['WITHDRAWAL', 'Rút tiền'],
  ['COMMISSION', 'Hoa hồng'],
  ['ACCOUNT', 'Tài khoản'],
  ['FEEDBACK', 'Góp ý / Báo lỗi'],
  ['OTHER', 'Khác']
]);

export const categoryLabel = (category: string): string => CATEGORY_LABEL.get(category) ?? category;

export const supportErrorText = (err: unknown, fallback: string): string =>
  isConflict(err) ? `${fallback}: yêu cầu này đã đóng` : apiErrorMessage(err, fallback);
