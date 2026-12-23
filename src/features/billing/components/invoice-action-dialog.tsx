'use client';

import { toast } from 'sonner';
import { ZConfirm } from '@/components/zentrix/z-confirm';
import { apiErrorMessage } from '@/lib/api-error';
import { formatAmount } from '@/lib/format-number';
import { useIssueInvoice, useVoidInvoice } from '../api/queries';
import type { InvoiceDto } from '../api/types';
import { MONEY_UNIT, PAYMENT_TERM_DAYS } from '../constants';
import { InvoiceAction } from '../invoice-actions';
import { PaymentDialog } from './payment-dialog';

type ConfirmAction = InvoiceAction.ISSUE | InvoiceAction.VOID;

interface ConfirmCopy {
  title: string;
  description: string;
  confirm: string;
  done: string;
  failed: string;
}

const CONFIRM_COPY: Record<ConfirmAction, (invoice: InvoiceDto) => ConfirmCopy> = {
  [InvoiceAction.ISSUE]: (i) => ({
    title: `Phát hành ${i.number}?`,
    description: `Hoá đơn ${formatAmount(i.totalUsd)} ${MONEY_UNIT} chuyển sang "Đã phát hành", hạn thanh toán sau ${PAYMENT_TERM_DAYS} ngày. Hệ thống không gửi email, bạn cần tự báo cho sàn.`,
    confirm: 'Phát hành',
    done: `Đã phát hành ${i.number}, hãy báo cho sàn`,
    failed: `Chưa phát hành được ${i.number}`
  }),
  [InvoiceAction.VOID]: (i) => ({
    title: `Huỷ ${i.number}?`,
    description:
      'Hoá đơn đã huỷ không mở lại được. Sau khi huỷ, bạn có thể tạo lại hoá đơn của tháng này với số liệu mới nhất.',
    confirm: 'Huỷ hoá đơn',
    done: `Đã huỷ ${i.number}`,
    failed: `Chưa huỷ được ${i.number}`
  })
};

interface InvoiceActionDialogProps {
  action: InvoiceAction;
  invoice: InvoiceDto;
  onClose: () => void;
}

// Confirmation or form for one invoice action; mount it only while open
export function InvoiceActionDialog({ action, invoice, onClose }: InvoiceActionDialogProps) {
  const issue = useIssueInvoice();
  const cancel = useVoidInvoice();
  if (action === InvoiceAction.RECORD_PAYMENT) {
    return <PaymentDialog invoice={invoice} onClose={onClose} />;
  }

  const mutation = action === InvoiceAction.ISSUE ? issue : cancel;
  const copy = CONFIRM_COPY[action](invoice);
  const run = async () => {
    try {
      await mutation.mutateAsync(invoice.id);
      toast.success(copy.done);
      onClose();
    } catch (err) {
      toast.error(apiErrorMessage(err, copy.failed));
    }
  };

  return (
    <ZConfirm
      open
      onOpenChange={(open) => !open && onClose()}
      title={copy.title}
      description={copy.description}
      confirmLabel={copy.confirm}
      pending={mutation.isPending}
      onConfirm={() => void run()}
    />
  );
}
