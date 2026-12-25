'use client';

import { toast } from 'sonner';
import { z } from 'zod';
import { Icons } from '@/components/icons';
import { useAppForm } from '@/components/ui/tanstack-form';
import { ZButton } from '@/components/zentrix/primitives';
import { ZTextField } from '@/components/zentrix/z-text-field';
import { ZModal } from '@/features/withdrawals/components/z-modal';
import { useCreateKey } from '../api/queries';
import { ApiScope } from '../api/types';
import { API_SCOPE_HINT, MAX_KEY_NAME, MIN_KEY_NAME } from '../constants';
import { developerErrorText } from '../utils';
import { CheckboxList } from './checkbox-list';

const keySchema = z.object({
  name: z.string().trim().min(MIN_KEY_NAME, `Tên tối thiểu ${MIN_KEY_NAME} ký tự`),
  scopes: z.array(z.enum(ApiScope)).min(1, 'Chọn ít nhất một quyền')
});

const DEFAULT_VALUES: z.infer<typeof keySchema> = { name: '', scopes: [ApiScope.TRADES_READ] };
const SCOPE_OPTIONS = Object.values(ApiScope).map((s) => ({
  value: s,
  label: s,
  hint: API_SCOPE_HINT[s],
  mono: true
}));

interface CreateKeyDialogProps {
  tenantId: string;
  onClose: () => void;
  // Receives the full key, which the backend never returns again
  onCreated: (secret: string) => void;
}

export function CreateKeyDialog({ tenantId, onClose, onCreated }: CreateKeyDialogProps) {
  const create = useCreateKey(tenantId);
  const form = useAppForm({
    defaultValues: DEFAULT_VALUES,
    validators: { onSubmit: keySchema },
    onSubmit: async ({ value }) => {
      try {
        onCreated(await create.mutateAsync({ name: value.name.trim(), scopes: value.scopes }));
      } catch (err) {
        toast.error(developerErrorText(err, 'Chưa tạo được khoá'));
      }
    }
  });

  return (
    <ZModal
      open
      onOpenChange={(open) => !open && !create.isPending && onClose()}
      tone='pri'
      icon={<Icons.lock className='size-4' />}
      title='Tạo API key'
      subtitle='Chỉ cấp quyền mà hệ thống của sàn thật sự cần'
      footer={
        <>
          <ZButton onClick={onClose} disabled={create.isPending}>
            Huỷ
          </ZButton>
          <ZButton
            variant='primary'
            disabled={create.isPending}
            onClick={() => void form.handleSubmit()}
          >
            {create.isPending && <Icons.spinner className='size-4 animate-spin' />}
            Tạo khoá
          </ZButton>
        </>
      }
    >
      <form.Field name='name'>
        {(field) => (
          <ZTextField
            id='api-key-name'
            label='Tên khoá'
            placeholder='VD: Hệ thống CRM'
            maxLength={MAX_KEY_NAME}
            value={field.state.value}
            onValueChange={field.handleChange}
            onBlur={field.handleBlur}
            errors={field.state.meta.errors}
          />
        )}
      </form.Field>
      <form.Field name='scopes'>
        {(field) => (
          <CheckboxList
            idPrefix='api-scope'
            legend='Quyền'
            options={SCOPE_OPTIONS}
            value={field.state.value}
            onChange={field.handleChange}
            error={field.state.meta.errors[0]?.message}
          />
        )}
      </form.Field>
    </ZModal>
  );
}
