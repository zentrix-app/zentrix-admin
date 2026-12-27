import type { ZTone } from '@/components/zentrix/primitives';
import { StatementStatus } from '@/features/tenants/api/types';
import { StatementSource, SubmissionStatus } from './types';

// Opens one received statement directly
export const STATEMENT_PARAM = 'statement';

export const PULL_HOUR_UTC = 2;
export const VN_TIME_ZONE = 'Asia/Ho_Chi_Minh';
export const PULL_SCHEDULE_NOTE = 'tự kéo sao kê ngày hôm trước lúc 09:00 giờ VN (02:00 UTC)';
export const BROKER_API_BASE = '/api/broker';
export const UPLOAD_ENDPOINT = `${BROKER_API_BASE}/reports/csv`;
export const pullEndpoint = (brokerCode: string, date: string) =>
  `${BROKER_API_BASE}/${encodeURIComponent(brokerCode)}/statements/pull?date=${encodeURIComponent(date)}`;
export const UPLOAD_SUPER_ADMIN_ONLY = 'Chỉ quản trị cấp cao được tải sao kê lên';
export const PULL_FORBIDDEN = 'Bạn không được giao sàn này nên không kéo được sao kê';
export const CSV_ACCEPT = '.csv,text/csv';
export const CSV_COLUMNS_NOTE =
  'Cột bắt buộc: account, ticket, symbol, lots, close_time (UTC), rebate; currency tuỳ chọn (mặc định USD).';
export const STATEMENT_FILE_ACCEPT = '.json,application/json';
export const STATEMENT_FILE_NOTE =
  'File JSON theo mẫu sao kê hằng ngày. Zentrix duyệt xong mới tính hoa hồng.';
export const EXPORT_FILENAME_PREFIX = 'sao-ke';

export const STATUS_TONE: Record<StatementStatus, ZTone> = {
  [StatementStatus.PROCESSED]: 'up',
  [StatementStatus.PARTIAL]: 'warn',
  [StatementStatus.FAILED]: 'down',
  [StatementStatus.PENDING]: 'info'
};

export const STATUS_LABEL: Record<StatementStatus, string> = {
  [StatementStatus.PROCESSED]: 'Đã xử lý',
  [StatementStatus.PARTIAL]: 'Một phần',
  [StatementStatus.FAILED]: 'Thất bại',
  [StatementStatus.PENDING]: 'Đang chờ'
};

export const SOURCE_LABEL: Record<StatementSource, string> = {
  [StatementSource.AUTO]: 'Tự kéo',
  [StatementSource.ADMIN_UPLOAD]: 'Tải lên'
};

export const SUBMISSION_STATUS_META: Record<SubmissionStatus, { label: string; tone: ZTone }> = {
  [SubmissionStatus.PENDING]: { label: 'Chờ duyệt', tone: 'warn' },
  [SubmissionStatus.APPROVED]: { label: 'Đã duyệt', tone: 'up' },
  [SubmissionStatus.REJECTED]: { label: 'Bị từ chối', tone: 'down' }
};

// Statuses that can be pulled again
export const RETRYABLE_STATUSES = new Set([StatementStatus.PARTIAL, StatementStatus.FAILED]);
