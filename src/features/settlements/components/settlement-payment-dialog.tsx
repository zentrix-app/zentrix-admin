'use client';

import { toast } from 'sonner';
import { useAppForm } from '@/components/ui/tanstack-form';
import { FormDialog } from '@/components/zentrix/form-dialog';
import { ZTextField } from '@/components/zentrix/z-text-field';
import { formatDecimal } from '@/lib/decimal';
import { submitFresh } from '@/lib/form-submit';
import { formatReportDay, reportDay } from '@/lib/report-day';
import { useRecordSettlementPayment } from '../api/queries';
import { SettlementStatus, type SettlementDto } from '../api/types';
import { MONEY_UNIT } from '../constants';
import { settlementErrorText } from '../lib/error-text';
import { paymentSchema, paymentValues, toPaymentBody } from '../lib/schema';

interface SettlementPaymentDialogProps {
  settlement: SettlementDto;
  tenantName: string;
  onClose: () => void;
}

// Books money the broker already sent; the last payment releases the commissions at once
export function SettlementPaymentDialog(props: SettlementPaymentDialogProps) {
  const { settlement, tenantName, onClose } = props;
  const record = useRecordSettlementPayment();
  const form = useAppForm({
    defaultValues: paymentValues(settlement),
    validators: { onSubmit: paymentSchema(settlement.outstandingUsd) },
    onSubmit: async ({ value }) => {
      try {
        const result = await record.mutateAsync({ id: settlement.id, body: toPaymentBody(value) });
        toast.success(
          result.status === SettlementStatus.RELEASED
            ? 'Sàn đã trả đủ, hoa hồng của kỳ đã chuyển sang khả dụng'
            : `Đã ghi ${formatDecimal(value.amount)} ${MONEY_UNIT}, còn thiếu ${formatDecimal(result.outstandingUsd)} ${MONEY_UNIT}`
        );
        onClose();
      } catch (err) {
        toast.error(settlementErrorText(err, 'Chưa ghi được khoản sàn trả'));
      }
    }
  });

  return (
    <FormDialog
      title='Ghi khoản sàn trả'
      description={`${tenantName}, kỳ đến ${formatReportDay(settlement.lastDay)} còn thiếu ${formatDecimal(settlement.outstandingUsd)} ${MONEY_UNIT}. Khi trả đủ, hoa hồng của kỳ được giải ngân ngay và không đảo lại được.`}
      submitLabel='Ghi nhận'
      pending={record.isPending}
      onSubmit={() => void submitFresh(form)}
      onClose={onClose}
    >
      <form.AppField name='amount'>
        {(field) => (
          <ZTextField
            id='settle-amount'
            inputMode='decimal'
            label='Số tiền (USD)'
            value={field.state.value}
            onValueChange={field.handleChange}
            errors={field.state.meta.errors}
          />
        )}
      </form.AppField>
      <form.AppField name='reference'>
        {(field) => (
          <ZTextField
            id='settle-reference'
            label='Mã giao dịch'
            hint='Mỗi mã chỉ ghi được một lần cho một sàn'
            value={field.state.value}
            onValueChange={field.handleChange}
            errors={field.state.meta.errors}
          />
        )}
      </form.AppField>
      <form.AppField name='paidDay'>
        {(field) => (
          <ZTextField
            id='settle-day'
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
            id='settle-note'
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
