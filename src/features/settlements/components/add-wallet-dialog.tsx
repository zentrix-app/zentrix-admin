'use client';

import { toast } from 'sonner';
import { useAppForm } from '@/components/ui/tanstack-form';
import { FormDialog } from '@/components/zentrix/form-dialog';
import { ZTextField } from '@/components/zentrix/z-text-field';
import { submitFresh } from '@/lib/form-submit';
import { useAddBrokerWallet } from '../api/queries';
import { settlementErrorText } from '../lib/error-text';
import { brokerWalletSchema } from '../lib/schema';

interface AddWalletDialogProps {
  tenantId: string;
  tenantName: string;
  onClose: () => void;
}

export function AddWalletDialog({ tenantId, tenantName, onClose }: AddWalletDialogProps) {
  const add = useAddBrokerWallet();
  const form = useAppForm({
    defaultValues: { address: '', label: '' },
    validators: { onSubmit: brokerWalletSchema },
    onSubmit: async ({ value }) => {
      try {
        await add.mutateAsync({
          tenant_id: tenantId,
          address: value.address.trim(),
          label: value.label.trim() || undefined
        });
        toast.success(`Đã thêm ví của ${tenantName}`);
        onClose();
      } catch (err) {
        toast.error(settlementErrorText(err, 'Chưa thêm được ví'));
      }
    }
  });

  return (
    <FormDialog
      title='Thêm ví gửi của sàn'
      description={`USDT từ ví này tự ghi cho ${tenantName}, kể cả các khoản chưa rõ sàn đã nhận trước đây. Đừng thêm ví của sàn giao dịch như Binance.`}
      submitLabel='Thêm ví'
      pending={add.isPending}
      onSubmit={() => void submitFresh(form)}
      onClose={onClose}
    >
      <form.AppField name='address'>
        {(field) => (
          <ZTextField
            id='wallet-address'
            label='Địa chỉ ví (BEP-20)'
            placeholder='0x…'
            spellCheck={false}
            className='font-mono'
            value={field.state.value}
            onValueChange={field.handleChange}
            errors={field.state.meta.errors}
          />
        )}
      </form.AppField>
      <form.AppField name='label'>
        {(field) => (
          <ZTextField
            id='wallet-label'
            label='Tên gợi nhớ (không bắt buộc)'
            value={field.state.value}
            onValueChange={field.handleChange}
            errors={field.state.meta.errors}
          />
        )}
      </form.AppField>
    </FormDialog>
  );
}
