'use client';

import { toast } from 'sonner';
import { useAppForm } from '@/components/ui/tanstack-form';
import { FormDialog } from '@/components/zentrix/form-dialog';
import { zText } from '@/components/zentrix/primitives';
import { ZSelect } from '@/components/zentrix/z-select';
import { ZTextField } from '@/components/zentrix/z-text-field';
import { apiErrorMessage } from '@/lib/api-error';
import { formatAmount } from '@/lib/format-number';
import { reportDay } from '@/lib/report-day';
import { useRecordPayment } from '../api/queries';
import { PaymentMethodKind, type InvoiceDto } from '../api/types';
import { MONEY_UNIT, PAYMENT_METHOD_META } from '../constants';
import { paymentFormValues, paymentSchema, toPaymentInput } from '../payment-schema';

const METHOD_OPTIONS = Object.values(PaymentMethodKind).map((m) => ({
  value: m,
  label: PAYMENT_METHOD_META[m].label
}));

interface PaymentDialogProps {
  invoice: InvoiceDto;
  onClose: () => void;
}

// Records money already received outside the system; mount it only while open
export function PaymentDialog({ invoice, onClose }: PaymentDialogProps) {
  const record = useRecordPayment();
  const form = useAppForm({
    defaultValues: paymentFormValues(invoice),
    validators: { onSubmit: paymentSchema(invoice.outstandingUsd) },
    onSubmit: async ({ value }) => {
      try {
        await record.mutateAsync(toPaymentInput(invoice.id, value));
        toast.success(`Đã ghi nhận ${formatAmount(value.amount)} USD cho ${invoice.number}`);
        onClose();
      } catch (err) {
        toast.error(apiErrorMessage(err, 'Chưa ghi nhận được thanh toán'));
      }
    }
  });

  return (
    <FormDialog
      title='Ghi nhận thanh toán'
      description={`${invoice.number} còn phải thu ${formatAmount(invoice.outstandingUsd)} ${MONEY_UNIT}. Đây chỉ là ghi sổ khoản đã nhận, hệ thống không tự thu tiền.`}
      submitLabel='Ghi nhận'
      pending={record.isPending}
      onSubmit={() => void form.handleSubmit()}
      onClose={onClose}
    >
      <form.AppField name='amount'>
        {(field) => (
          <ZTextField
            id='pay-amount'
            inputMode='decimal'
            label='Số tiền (USD)'
            value={field.state.value}
            onValueChange={field.handleChange}
            errors={field.state.meta.errors}
          />
        )}
      </form.AppField>
      <form.AppField name='method'>
        {(field) => (
          <div>
            <label htmlFor='pay-method' className={zText.label}>
              Hình thức
            </label>
            <ZSelect
              id='pay-method'
              value={field.state.value}
              onValueChange={(v) => field.handleChange(v as PaymentMethodKind)}
              options={METHOD_OPTIONS}
            />
          </div>
        )}
      </form.AppField>
      <form.AppField name='reference'>
        {(field) => (
          <ZTextField
            id='pay-reference'
            label='Mã giao dịch'
            hint='Mỗi mã chỉ ghi được một lần cho hoá đơn này'
            value={field.state.value}
            onValueChange={field.handleChange}
            errors={field.state.meta.errors}
          />
        )}
      </form.AppField>
      <form.AppField name='paidDay'>
        {(field) => (
          <ZTextField
            id='pay-day'
            type='date'
            label='Ngày nhận tiền'
            max={reportDay(new Date())}
            value={field.state.value}
            onValueChange={field.handleChange}
            errors={field.state.meta.errors}
          />
        )}
      </form.AppField>
      <form.AppField name='note'>
        {(field) => (
          <ZTextField
            id='pay-note'
            label='Ghi chú (không bắt buộc)'
            value={field.state.value}
            onValueChange={field.handleChange}
            errors={field.state.meta.errors}
          />
        )}
      </form.AppField>
    </FormDialog>
  );
}
