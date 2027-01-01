'use client';

import { toast } from 'sonner';
import { useAppForm } from '@/components/ui/tanstack-form';
import { FormDialog } from '@/components/zentrix/form-dialog';
import { ZKv, zText } from '@/components/zentrix/primitives';
import { ZSelect } from '@/components/zentrix/z-select';
import { ZTextField } from '@/components/zentrix/z-text-field';
import type { TenantDto } from '@/features/tenants/api/types';
import { formatDecimal } from '@/lib/decimal';
import { submitFresh } from '@/lib/form-submit';
import { cn } from '@/lib/utils';
import { useAddBrokerWallet } from '../api/queries';
import type { DepositDto } from '../api/types';
import { settlementErrorText } from '../lib/error-text';
import { assignDepositSchema } from '../lib/schema';

interface AssignDepositDialogProps {
  deposit: DepositDto;
  tenants: TenantDto[];
  onClose: () => void;
}

// Names the broker behind an unknown sender by registering its wallet
export function AssignDepositDialog({ deposit, tenants, onClose }: AssignDepositDialogProps) {
  const add = useAddBrokerWallet();
  const form = useAppForm({
    defaultValues: { tenantId: '', label: '' },
    validators: { onSubmit: assignDepositSchema },
    onSubmit: async ({ value }) => {
      try {
        await add.mutateAsync({
          tenant_id: value.tenantId,
          address: deposit.fromAddress,
          label: value.label.trim() || undefined
        });
        toast.success('Đã gán ví gửi cho sàn');
        onClose();
      } catch (err) {
        toast.error(settlementErrorText(err, 'Chưa gán được cho sàn'));
      }
    }
  });

  return (
    <FormDialog
      title='Gán khoản USDT cho sàn'
      description='Ví gửi được đăng ký cho sàn bạn chọn. Mọi khoản khác từ ví này, đã nhận mà chưa rõ sàn hoặc chuyển đến sau này, cũng tính cho sàn đó. Nếu đây là ví của sàn giao dịch như Binance thì đừng gán.'
      submitLabel='Gán cho sàn'
      pending={add.isPending}
      onSubmit={() => void submitFresh(form)}
      onClose={onClose}
    >
      <div className='text-[12px]'>
        <ZKv
          label='Số tiền'
          value={<b className='font-semibold'>{formatDecimal(deposit.amountUsd)} USDT</b>}
        />
        <ZKv
          label='Ví gửi'
          value={
            <span className={cn(zText.mono, 'text-[12px] break-all')}>{deposit.fromAddress}</span>
          }
        />
      </div>
      <form.AppField name='tenantId'>
        {(field) => (
          <div>
            <label htmlFor='assign-tenant' className={zText.label}>
              Sàn
            </label>
            <ZSelect
              id='assign-tenant'
              placeholder='Chọn sàn'
              value={field.state.value}
              onValueChange={field.handleChange}
              options={tenants.map((t) => ({ value: t.id, label: t.name }))}
            />
            {field.state.meta.errors.length > 0 && (
              <p role='alert' className='text-z-down-text mt-1.5 mb-0 text-[11px]'>
                Chọn sàn
              </p>
            )}
          </div>
        )}
      </form.AppField>
      <form.AppField name='label'>
        {(field) => (
          <ZTextField
            id='assign-label'
            label='Tên gợi nhớ của ví (không bắt buộc)'
            value={field.state.value}
            onValueChange={field.handleChange}
            errors={field.state.meta.errors}
          />
        )}
      </form.AppField>
    </FormDialog>
  );
}
