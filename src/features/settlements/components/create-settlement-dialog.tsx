'use client';

import { toast } from 'sonner';
import { useAppForm } from '@/components/ui/tanstack-form';
import { FormDialog } from '@/components/zentrix/form-dialog';
import { zText } from '@/components/zentrix/primitives';
import { ZSelect } from '@/components/zentrix/z-select';
import { ZTextField } from '@/components/zentrix/z-text-field';
import type { TenantDto } from '@/features/tenants/api/types';
import { formatDecimal } from '@/lib/decimal';
import { submitFresh } from '@/lib/form-submit';
import { utcYesterday } from '@/lib/utc-day';
import { useCreateSettlement } from '../api/queries';
import type { SettlementDto } from '../api/types';
import { MONEY_UNIT } from '../constants';
import { settlementErrorText } from '../lib/error-text';
import { createSettlementSchema, type CreateSettlementValues } from '../lib/schema';

interface CreateSettlementDialogProps {
  tenants: TenantDto[];
  tenantId?: string;
  onCreated: (settlement: SettlementDto) => void;
  onClose: () => void;
}

// Groups everything a broker owes until now, or up to one past UTC day, into a settlement
export function CreateSettlementDialog(props: CreateSettlementDialogProps) {
  const { tenants, tenantId, onCreated, onClose } = props;
  const create = useCreateSettlement();
  const defaultValues: CreateSettlementValues = {
    tenantId: tenantId ?? tenants[0]?.id ?? '',
    cutoffDay: '',
    note: ''
  };
  const form = useAppForm({
    defaultValues,
    validators: { onSubmit: createSettlementSchema },
    onSubmit: async ({ value }) => {
      try {
        const created = await create.mutateAsync({
          tenant_id: value.tenantId,
          cutoff_date: value.cutoffDay || undefined,
          note: value.note.trim() || undefined
        });
        toast.success(
          `Đã tạo kỳ, sàn phải trả ${formatDecimal(created.expectedUsd)} ${MONEY_UNIT}`
        );
        onCreated(created);
        onClose();
      } catch (err) {
        toast.error(settlementErrorText(err, 'Chưa tạo được kỳ đối soát'));
      }
    }
  });

  return (
    <FormDialog
      title='Tạo kỳ đối soát'
      description='Gom mọi lệnh và khoản thu hồi chưa thuộc kỳ nào, đã đóng đến lúc bạn bấm tạo. Lệnh đến sau sẽ vào kỳ sau, một ngày tạo được nhiều kỳ.'
      submitLabel='Tạo kỳ'
      pending={create.isPending}
      onSubmit={() => void submitFresh(form)}
      onClose={onClose}
    >
      <form.AppField name='tenantId'>
        {(field) => (
          <div>
            <label htmlFor='settlement-tenant' className={zText.label}>
              Sàn
            </label>
            <ZSelect
              id='settlement-tenant'
              value={field.state.value}
              onValueChange={field.handleChange}
              options={tenants.map((t) => ({ value: t.id, label: t.name }))}
              className='data-[size=default]:h-11'
            />
          </div>
        )}
      </form.AppField>
      <form.AppField name='cutoffDay'>
        {(field) => (
          <ZTextField
            id='settlement-day'
            type='date'
            label='Chỉ tính đến hết ngày (không bắt buộc)'
            hint='Để trống là tính đến ngay bây giờ. Ngày tính theo UTC, kết thúc lúc 07:00 sáng hôm sau giờ Việt Nam'
            max={utcYesterday()}
            value={field.state.value}
            onValueChange={field.handleChange}
            errors={field.state.meta.errors}
          />
        )}
      </form.AppField>
      <form.AppField name='note'>
        {(field) => (
          <ZTextField
            id='settlement-note'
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
