import type { Icons } from '@/components/icons';
import { InvoiceStatus, type InvoiceDto } from './api/types';

export enum InvoiceAction {
  ISSUE = 'ISSUE',
  RECORD_PAYMENT = 'RECORD_PAYMENT',
  VOID = 'VOID'
}

interface InvoiceActionMeta {
  label: string;
  icon: keyof typeof Icons;
}

export const INVOICE_ACTION_META: Record<InvoiceAction, InvoiceActionMeta> = {
  [InvoiceAction.ISSUE]: { label: 'Phát hành', icon: 'check' },
  [InvoiceAction.RECORD_PAYMENT]: { label: 'Ghi nhận thanh toán', icon: 'billing' },
  [InvoiceAction.VOID]: { label: 'Huỷ hoá đơn', icon: 'close' }
};

const OPEN = new Set([InvoiceStatus.SENT, InvoiceStatus.OVERDUE]);

// Same rules as the backend, so a refused action is not offered
const CAN_RUN: Record<InvoiceAction, (invoice: InvoiceDto) => boolean> = {
  [InvoiceAction.ISSUE]: (i) => i.status === InvoiceStatus.DRAFT,
  [InvoiceAction.RECORD_PAYMENT]: (i) => OPEN.has(i.status) && i.outstandingUsd > 0,
  [InvoiceAction.VOID]: (i) =>
    i.status === InvoiceStatus.DRAFT || (OPEN.has(i.status) && !i.payments.length)
};

export const availableActions = (invoice: InvoiceDto): InvoiceAction[] =>
  Object.values(InvoiceAction).filter((action) => CAN_RUN[action](invoice));
