import { toast } from 'sonner';
import type { Icons } from '@/components/icons';
import { InvoiceDto, InvoiceStatus } from './api/types';
import { SAMPLE_NOTE } from './constants';

export enum InvoiceAction {
  DOWNLOAD_PDF = 'DOWNLOAD_PDF',
  RESEND = 'RESEND',
  MARK_PAID = 'MARK_PAID'
}

interface InvoiceActionMeta {
  label: string;
  icon: keyof typeof Icons;
  enabledFor: ReadonlySet<InvoiceStatus>;
  // Honest outcome: nothing is sent or saved without a billing API
  pendingMessage: (number: string) => string;
}

const SAMPLE_PREFIX = 'Bản mẫu: ';

const OPEN = new Set([InvoiceStatus.SENT, InvoiceStatus.OVERDUE]);
const ISSUED = new Set([
  InvoiceStatus.SENT,
  InvoiceStatus.OVERDUE,
  InvoiceStatus.PAID,
  InvoiceStatus.VOID
]);

export const INVOICE_ACTION_META: Record<InvoiceAction, InvoiceActionMeta> = {
  [InvoiceAction.DOWNLOAD_PDF]: {
    label: 'Tải PDF',
    icon: 'download',
    enabledFor: ISSUED,
    pendingMessage: (n) => `PDF ${n} chưa tạo`
  },
  [InvoiceAction.RESEND]: {
    label: 'Gửi lại',
    icon: 'send',
    enabledFor: OPEN,
    pendingMessage: (n) => `gửi lại ${n} chưa thực hiện`
  },
  [InvoiceAction.MARK_PAID]: {
    label: 'Đánh dấu đã thanh toán',
    icon: 'check',
    enabledFor: OPEN,
    pendingMessage: (n) => `trạng thái đã thanh toán của ${n} chưa lưu`
  }
};

export const INVOICE_ACTIONS = Object.values(InvoiceAction);

export const canRun = (action: InvoiceAction, invoice: InvoiceDto): boolean =>
  INVOICE_ACTION_META[action].enabledFor.has(invoice.status);

export function runInvoiceAction(action: InvoiceAction, invoice: InvoiceDto): void {
  toast.info(`${SAMPLE_PREFIX}${INVOICE_ACTION_META[action].pendingMessage(invoice.number)}`, {
    description: SAMPLE_NOTE
  });
}

export function notifySample(message: string): void {
  toast.info(`${SAMPLE_PREFIX}${message}`, { description: SAMPLE_NOTE });
}
