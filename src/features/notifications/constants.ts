import { TemplateLocale, TemplateValues } from './api/types';

export const LOCALE_OPTIONS = [
  { value: TemplateLocale.VI, label: 'Tiếng Việt' },
  { value: TemplateLocale.EN, label: 'English' }
];

export const DEFAULT_TEST_RECIPIENT = 'admin@zentrix.io';

export const NOTIFY_MESSAGES = {
  testSendNotWired: 'Bản mẫu: email thử chưa gửi (console chưa nối notification-svc)',
  saveNotWired: 'Bản mẫu: mẫu thông báo chưa lưu',
  restored: 'Đã khôi phục nội dung mặc định (chưa lưu)',
  invalidRecipient: 'Email nhận thử không đúng định dạng'
} as const;

// Variables rendered in monospace in the preview (addresses, hashes)
export const MONO_VARIABLES: ReadonlySet<string> = new Set(['wallet_address', 'tx_hash']);

// Sample data the client-side preview substitutes into placeholders
const SHARED_SAMPLE: TemplateValues = {
  user_name: 'Nguyễn Văn Minh',
  otp_code: '481903',
  wallet_address: '0x8A3f…1F02',
  commission_amount: '$128,40',
  trade_date: '07/11',
  receive_amount: '250',
  tx_hash: '0x9c1e…4b7a',
  withdrawal_id: 'WD-8761',
  trader_name: 'Phạm Gia Huy'
};

export const SAMPLE_VALUES: Record<TemplateLocale, TemplateValues> = {
  [TemplateLocale.VI]: { ...SHARED_SAMPLE, expires_in: '15 phút', reason: 'ví sai mạng' },
  [TemplateLocale.EN]: {
    ...SHARED_SAMPLE,
    commission_amount: '$128.40',
    expires_in: '15 minutes',
    reason: 'wrong network'
  }
};
