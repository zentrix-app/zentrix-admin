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

// billingEmail is undefined while the tenant itself could not be loaded
const emailPlan = (billingEmail?: string): string => {
  if (billingEmail) return `Hệ thống gửi email hoá đơn tới ${billingEmail}.`;
  return billingEmail === undefined
    ? 'Nếu sàn có email nhận hoá đơn, hệ thống gửi hoá đơn tới đó.'
    : 'Sàn chưa có email nhận hoá đơn nên bạn cần tự báo cho sàn. Thêm email ở mục Cài đặt sàn.';
};

const CONFIRM_COPY: Record<
  ConfirmAction,
  (invoice: InvoiceDto, billingEmail?: string) => ConfirmCopy
> = {
  [InvoiceAction.ISSUE]: (i, billingEmail) => ({
    title: `Phát hành ${i.number}?`,
    description: `Hoá đơn ${formatAmount(i.totalUsd)} ${MONEY_UNIT} chuyển sang "Đã phát hành", hạn thanh toán sau ${PAYMENT_TERM_DAYS} ngày. ${emailPlan(billingEmail)}`,
    confirm: 'Phát hành',
    done: `Đã phát hành ${i.number}`,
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
  billingEmail?: string;
  onClose: () => void;
}

// Confirmation or form for one invoice action; mount it only while open
export function InvoiceActionDialog({
  action,
  invoice,
  billingEmail,
  onClose
}: InvoiceActionDialogProps) {
  const issue = useIssueInvoice();
  const cancel = useVoidInvoice();
  if (action === InvoiceAction.RECORD_PAYMENT) {
    return <PaymentDialog invoice={invoice} onClose={onClose} />;
  }

  const issuing = action === InvoiceAction.ISSUE;
  const copy = CONFIRM_COPY[action](invoice, billingEmail);
  const run = async () => {
    try {
      if (!issuing) {
        await cancel.mutateAsync(invoice.id);
        toast.success(copy.done);
      } else if (await issue.mutateAsync(invoice.id)) {
        toast.success(copy.done, { description: 'Email hoá đơn đang được gửi cho sàn.' });
      } else {
        toast.warning(copy.done, { description: 'Chưa gửi email, bạn cần tự báo cho sàn.' });
      }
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
      pending={issue.isPending || cancel.isPending}
      onConfirm={() => void run()}
    />
  );
}
