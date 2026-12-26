import type { ZTone } from '@/components/zentrix/primitives';
import { EmailStatus, type EmailContent } from './api/types';

export enum EmailTab {
  TEMPLATES = 'TEMPLATES',
  LOGS = 'LOGS',
  SETTINGS = 'SETTINGS'
}

export const EMAIL_TABS = [
  { value: EmailTab.TEMPLATES, label: 'Mẫu email' },
  { value: EmailTab.LOGS, label: 'Lịch sử gửi' },
  { value: EmailTab.SETTINGS, label: 'Người gửi' }
];

export const EMAIL_STATUS_META: Record<EmailStatus, { label: string; tone: ZTone }> = {
  [EmailStatus.SENT]: { label: 'Đã gửi', tone: 'up' },
  [EmailStatus.FAILED]: { label: 'Lỗi', tone: 'down' },
  [EmailStatus.SKIPPED]: { label: 'Không gửi vì đang tắt', tone: 'neu' }
};

// Same limits as zentrix-backend-go
export const CONTENT_LIMITS: Record<keyof EmailContent, number> = {
  subject: 150,
  title: 120,
  body: 2000,
  note: 1000
};

export const MAX_SENDER_NAME = 64;
export const PREVIEW_DELAY_MS = 400;
export const SEARCH_DELAY_MS = 300;
export const LOG_RETENTION_DAYS = 90;
export const MANUAL_QUOTA_MESSAGE = 'Mỗi giờ chỉ gửi thử và gửi lại được 20 email, hãy đợi một lúc';
export const REJECTED_MESSAGE = 'Máy chủ email từ chối, xem lý do trong Lịch sử gửi';
