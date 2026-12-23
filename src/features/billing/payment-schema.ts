import { z } from 'zod';
import { formatAmount } from '@/lib/format-number';
import { reportDay, reportInstant } from '@/lib/report-day';
import { PaymentMethodKind, type InvoiceDto, type PaymentInput } from './api/types';

const MONEY_RE = /^\d{1,10}(\.\d{1,2})?$/;
const REFERENCE_MAX = 120;
const NOTE_MAX = 500;
const MIDDAY = '12:00:00';

export const paymentSchema = (outstandingUsd: number) =>
  z.object({
    amount: z
      .string()
      .trim()
      .regex(MONEY_RE, 'Nhập số tiền, tối đa 2 số lẻ')
      .refine((v) => Number(v) > 0, 'Số tiền phải lớn hơn 0')
      .refine(
        (v) => Number(v) <= outstandingUsd,
        `Không vượt số còn phải thu ${formatAmount(outstandingUsd)} USD`
      ),
    method: z.enum(PaymentMethodKind),
    reference: z
      .string()
      .trim()
      .min(1, 'Nhập mã giao dịch')
      .max(REFERENCE_MAX, `Tối đa ${REFERENCE_MAX} ký tự`),
    note: z.string().trim().max(NOTE_MAX, `Tối đa ${NOTE_MAX} ký tự`),
    paidDay: z
      .string()
      .min(1, 'Chọn ngày nhận tiền')
      .refine((v) => v <= reportDay(new Date()), 'Ngày nhận tiền không được ở tương lai')
  });

export type PaymentFormValues = z.infer<ReturnType<typeof paymentSchema>>;

export const paymentFormValues = (invoice: InvoiceDto): PaymentFormValues => ({
  amount: invoice.outstandingUsd.toFixed(2),
  method: PaymentMethodKind.BANK_TRANSFER,
  reference: '',
  note: '',
  paidDay: reportDay(new Date())
});

// Money received today is stamped now, since midday may still be ahead
export function toPaymentInput(
  invoiceId: string,
  value: PaymentFormValues,
  now: Date = new Date()
): PaymentInput {
  const today = value.paidDay === reportDay(now);
  return {
    invoiceId,
    amountUsd: value.amount.trim(),
    method: value.method,
    reference: value.reference.trim(),
    note: value.note.trim() || undefined,
    paidAt: today ? now.toISOString() : reportInstant(value.paidDay, MIDDAY)
  };
}
