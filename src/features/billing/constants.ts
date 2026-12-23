import type { Icons } from '@/components/icons';
import type { ZTone } from '@/components/zentrix/primitives';
import { InvoiceLineKind, InvoiceStatus, PaymentMethodKind } from './api/types';

export const MONEY_UNIT = 'USD';
export const EMPTY_CELL = '—';
// Months of history asked from the backend, the longest chart range
export const OVERVIEW_MONTHS = 12;
// Ended months offered when generating invoices
export const GENERATE_MONTHS = 12;
// Set by the backend when an invoice is issued
export const PAYMENT_TERM_DAYS = 14;

export const INVOICE_STATUS_META: Record<InvoiceStatus, { label: string; tone: ZTone }> = {
  [InvoiceStatus.DRAFT]: { label: 'Nháp', tone: 'neu' },
  [InvoiceStatus.SENT]: { label: 'Đã phát hành', tone: 'info' },
  [InvoiceStatus.PAID]: { label: 'Đã thanh toán', tone: 'up' },
  [InvoiceStatus.OVERDUE]: { label: 'Quá hạn', tone: 'down' },
  [InvoiceStatus.VOID]: { label: 'Đã huỷ', tone: 'neu' }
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
  [InvoiceLineKind.REVENUE_SHARE]: 'Chia sẻ doanh thu'
};

export const PAYMENT_METHOD_META: Record<
  PaymentMethodKind,
  { label: string; icon: keyof typeof Icons }
> = {
  [PaymentMethodKind.CARD]: { label: 'Thẻ', icon: 'creditCard' },
  [PaymentMethodKind.BANK_TRANSFER]: { label: 'Chuyển khoản', icon: 'billing' }
};

export const INVOICE_CSV_HEADER = [
  'Số hoá đơn',
  'Sàn',
  'Kỳ từ',
  'Kỳ đến',
  'Phí gói (USD)',
  'Chia sẻ doanh thu (USD)',
  'Tổng (USD)',
  'Đã thu (USD)',
  'Trạng thái',
  'Hạn thanh toán'
];
