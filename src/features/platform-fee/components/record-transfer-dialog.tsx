'use client';

import type * as React from 'react';
import { toast } from 'sonner';
import { Icons } from '@/components/icons';
import { useAppForm } from '@/components/ui/tanstack-form';
import { FormDialog } from '@/components/zentrix/form-dialog';
import { ZKv, ZNote } from '@/components/zentrix/primitives';
import { ZTextField } from '@/components/zentrix/z-text-field';
import { formatDecimal, subtractDecimal } from '@/lib/decimal';
import { submitFresh } from '@/lib/form-submit';
import { useRecordTransfer } from '../api/queries';
import { MONEY_UNIT } from '../constants';
import { platformFeeErrorText } from '../lib/error-text';
import { localMinute, toTransferBody, transferSchema, transferValues } from '../lib/schema';

type TransferField = keyof ReturnType<typeof transferValues>;

const FIELDS: (Omit<React.ComponentProps<typeof ZTextField>, 'id' | 'onValueChange'> & {
  name: TransferField;
})[] = [
  { name: 'amount', label: 'Số tiền đã chuyển (USDT)', inputMode: 'decimal' },
  {
    name: 'toAddress',
    label: 'Ví riêng đã nhận tiền (BEP-20)',
    placeholder: '0x…',
    spellCheck: false,
    className: 'font-mono'
  },
  {
    name: 'txHash',
    label: 'Mã giao dịch (tx hash)',
    hint: 'Mỗi mã chỉ ghi được một lần',
    placeholder: '0x…',
    spellCheck: false,
    className: 'font-mono'
  },
  { name: 'at', label: 'Chuyển lúc (giờ Việt Nam)', type: 'datetime-local' },
  { name: 'note', label: 'Ghi chú (không bắt buộc)' }
];

interface RecordTransferDialogProps {
  balanceUsd: string;
  // Absent while the server has no treasury address
  treasury?: string;
  onClose: () => void;
}

// Books a transfer the key holder already sent; the server never moves this money
export function RecordTransferDialog(props: RecordTransferDialogProps) {
  const { balanceUsd, treasury, onClose } = props;
  const record = useRecordTransfer();
  const schema = transferSchema(balanceUsd, treasury);
  const form = useAppForm({
    defaultValues: transferValues(),
    validators: { onSubmit: schema },
    onSubmit: async ({ value }) => {
      try {
        await record.mutateAsync(toTransferBody(value));
        toast.success(`Đã ghi lần chuyển ${formatDecimal(value.amount)} ${MONEY_UNIT}`);
        onClose();
      } catch (err) {
        toast.error(platformFeeErrorText(err, 'Chưa ghi được lần chuyển'));
      }
    }
  });

  return (
    <FormDialog
      title='Ghi lần chuyển'
      description='Ghi lại tiền đã chuyển từ ví treasury sang ví riêng của Zentrix, để trừ vào số dư.'
      submitLabel='Ghi nhận'
      pending={record.isPending}
      onSubmit={() => void submitFresh(form)}
      onClose={onClose}
    >
      <ZNote className='border-z-warn-soft bg-z-warn-soft text-z-warn-text'>
        <Icons.alertCircle className='size-4 shrink-0' aria-hidden='true' />
        <span className='min-w-0'>
          <b>Hệ thống không gửi tiền.</b> Hãy tự chuyển từ ví treasury trước, rồi ghi lại giao dịch
          đã thành công ở đây.
        </span>
      </ZNote>
      {FIELDS.map(({ name, ...input }) => (
        <form.AppField key={name} name={name}>
          {(field) => (
            <ZTextField
              {...input}
              id={`transfer-${name}`}
              max={name === 'at' ? localMinute() : undefined}
              value={field.state.value}
              onValueChange={field.handleChange}
              errors={field.state.meta.errors}
            />
          )}
        </form.AppField>
      ))}
      <form.Subscribe selector={(state) => state.values.amount}>
        {(amount) => {
          const readable = schema.shape.amount.safeParse(amount).success;
          return (
            <div className='text-[12px]'>
              <ZKv label='Số dư ví hiện có' value={`${formatDecimal(balanceUsd)} ${MONEY_UNIT}`} />
              <ZKv
                label='Số dư sau khi ghi'
                value={
                  readable
                    ? `${formatDecimal(subtractDecimal(balanceUsd, amount))} ${MONEY_UNIT}`
                    : '—'
                }
              />
            </div>
          );
        }}
      </form.Subscribe>
    </FormDialog>
  );
}
