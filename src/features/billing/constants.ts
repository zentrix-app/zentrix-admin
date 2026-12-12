import type { Icons } from '@/components/icons';
import type { ZTone } from '@/components/zentrix/primitives';
import { BillingCycle } from '@/features/subscriptions/api/types';
import { InvoiceLineKind, InvoiceStatus, PaymentMethodKind, PaymentOutcome } from './api/types';

export const MONEY_UNIT = 'USD';
export const EMPTY_CELL = '—';
// Appended to toasts for actions that have no billing endpoint yet
export const SAMPLE_NOTE = 'Chưa nối API billing, chưa có thay đổi nào được lưu.';
// Trials ending within this window count as converting soon
export const TRIAL_WINDOW_DAYS = 30;

export const INVOICE_STATUS_META: Record<InvoiceStatus, { label: string; tone: ZTone }> = {
  [InvoiceStatus.DRAFT]: { label: 'Nháp', tone: 'neu' },
  [InvoiceStatus.SENT]: { label: 'Đã gửi', tone: 'info' },
  [InvoiceStatus.PAID]: { label: 'Đã thanh toán', tone: 'up' },
  [InvoiceStatus.OVERDUE]: { label: 'Quá hạn', tone: 'down' },
  [InvoiceStatus.VOID]: { label: 'Huỷ', tone: 'neu' }
};

export const STATUS_ALL = 'ALL' as const;
export type InvoiceStatusFilter = InvoiceStatus | typeof STATUS_ALL;

export const INVOICE_STATUS_FILTERS: InvoiceStatusFilter[] = [
  STATUS_ALL,
  InvoiceStatus.DRAFT,
  InvoiceStatus.SENT,
  InvoiceStatus.PAID,
  InvoiceStatus.OVERDUE,
  InvoiceStatus.VOID
];

export const statusFilterLabel = (filter: InvoiceStatusFilter): string =>
  filter === STATUS_ALL ? 'Tất cả' : INVOICE_STATUS_META[filter].label;

export const LINE_KIND_LABEL: Record<InvoiceLineKind, string> = {
  [InvoiceLineKind.PLAN_FEE]: 'Phí gói',
  [InvoiceLineKind.REVENUE_SHARE]: 'Chia sẻ doanh thu',
  [InvoiceLineKind.ADJUSTMENT]: 'Điều chỉnh'
};

export const PAYMENT_METHOD_META: Record<
  PaymentMethodKind,
  { label: string; icon: keyof typeof Icons }
> = {
  [PaymentMethodKind.CARD]: { label: 'Thẻ', icon: 'creditCard' },
  [PaymentMethodKind.BANK_TRANSFER]: { label: 'Chuyển khoản', icon: 'billing' },
  [PaymentMethodKind.NONE]: { label: 'Chưa có', icon: 'alertCircle' }
};

export const PAYMENT_OUTCOME_META: Record<PaymentOutcome, { label: string; tone: ZTone }> = {
  [PaymentOutcome.SUCCEEDED]: { label: 'Thành công', tone: 'up' },
  [PaymentOutcome.FAILED]: { label: 'Thất bại', tone: 'down' }
};

export const BILLING_CYCLE_LABEL: Record<BillingCycle, string> = {
  [BillingCycle.MONTHLY]: 'Hằng tháng',
  [BillingCycle.YEARLY]: 'Hằng năm'
};

export const INVOICE_CSV_HEADER = [
  'Số hoá đơn',
  'Sàn',
  'Kỳ từ',
  'Kỳ đến',
  'Phí gói (USD)',
  'Chia sẻ doanh thu (USD)',
  'Điều chỉnh (USD)',
  'Tổng (USD)',
  'Trạng thái',
  'Hạn thanh toán'
];
