'use client';

import { toast } from 'sonner';
import { Checkbox } from '@/components/ui/checkbox';
import { useAppForm } from '@/components/ui/tanstack-form';
import { FormDialog } from '@/components/zentrix/form-dialog';
import { ZTextField } from '@/components/zentrix/z-text-field';
import { formatDecimal } from '@/lib/decimal';
import { submitFresh } from '@/lib/form-submit';
import { reportDay } from '@/lib/report-day';
import { useRecordSettlementPayment } from '../api/queries';
import type { SettlementDto } from '../api/types';
import { MONEY_UNIT } from '../constants';
import { settlementErrorText } from '../lib/error-text';
import { canRelease, paymentExcess } from '../lib/money';
import { periodEnd } from '../lib/period';
import { EXCESS_UNCONFIRMED, paymentSchema, paymentValues, toPaymentBody } from '../lib/schema';

interface SettlementPaymentDialogProps {
  settlement: SettlementDto;
  tenantName: string;
  onClose: () => void;
}

interface ExcessConsentProps {
  excess: string;
  accepted: string;
  onAccept: (excess: string) => void;
  invalid: boolean;
}

// An amount above the debt is often a typo, so the admin confirms the exact excess
function ExcessConsent({ excess, accepted, onAccept, invalid }: ExcessConsentProps) {
  const checked = accepted === excess;
  const missing = invalid && !checked;
  return (
    <div>
      <div className='flex items-start gap-2.5'>
        <Checkbox
          id='settle-excess'
          className='mt-0.5'
          checked={checked}
          onCheckedChange={(on) => onAccept(on === true ? excess : '')}
          aria-invalid={missing}
          aria-describedby={missing ? 'settle-excess-note' : undefined}
        />
        <label htmlFor='settle-excess' className='text-[12px]'>
          Số tiền vượt số còn thiếu {formatDecimal(excess)} {MONEY_UNIT}. Tôi xác nhận sàn đã trả
          dư, phần dư thành tiền dư trừ vào kỳ sau khi kỳ này được giải ngân.
        </label>
      </div>
      {missing && (
        <p id='settle-excess-note' className='text-z-down-text mt-1.5 mb-0 text-[11px]'>
          {EXCESS_UNCONFIRMED}
        </p>
      )}
    </div>
  );
}

// Only books money the broker already sent; a super admin releases the commissions in a separate step
export function SettlementPaymentDialog(props: SettlementPaymentDialogProps) {
  const { settlement, tenantName, onClose } = props;
  const record = useRecordSettlementPayment();
  const form = useAppForm({
    defaultValues: paymentValues(settlement),
    validators: { onSubmit: paymentSchema(settlement.outstandingUsd) },
    onSubmit: async ({ value }) => {
      try {
        const result = await record.mutateAsync({
          id: settlement.id,
          body: toPaymentBody(value, settlement.outstandingUsd)
        });
        const booked = `Đã ghi ${formatDecimal(value.amount)} ${MONEY_UNIT}`;
        toast.success(
          canRelease(result)
            ? `${booked}. Sàn đã trả đủ, kỳ đang chờ duyệt giải ngân`
            : `${booked}, còn thiếu ${formatDecimal(result.outstandingUsd)} ${MONEY_UNIT}`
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
      description={`${tenantName}, kỳ đến ${periodEnd(settlement)} còn thiếu ${formatDecimal(settlement.outstandingUsd)} ${MONEY_UNIT}. Bước này chỉ ghi nhận tiền đã về, chưa chia cho ai. Khi trả đủ, kỳ chờ bạn duyệt rồi mới giải ngân.`}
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
      <form.Subscribe selector={(state) => state.values.amount}>
        {(amount) => {
          const excess = paymentExcess(amount, settlement.outstandingUsd);
          return (
            excess && (
              <form.AppField name='acceptedExcess'>
                {(field) => (
                  <ExcessConsent
                    excess={excess}
                    accepted={field.state.value}
                    onAccept={field.handleChange}
                    invalid={field.state.meta.errors.length > 0}
                  />
                )}
              </form.AppField>
            )
          );
        }}
      </form.Subscribe>
      <form.AppField name='reference'>
        {(field) => (
          <ZTextField
            id='settle-reference'
            label='Mã giao dịch'
            hint='Mỗi mã chỉ ghi được một lần cho một sàn. Mã được lưu bằng chữ hoa, bỏ khoảng trắng'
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
