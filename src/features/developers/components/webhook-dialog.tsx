'use client';

import { toast } from 'sonner';
import { z } from 'zod';
import { Icons } from '@/components/icons';
import { useAppForm } from '@/components/ui/tanstack-form';
import { ZButton } from '@/components/zentrix/primitives';
import { ZSwitch } from '@/components/zentrix/z-switch';
import { ZTextField } from '@/components/zentrix/z-text-field';
import { ZModal } from '@/features/withdrawals/components/z-modal';
import { useCreateEndpoint, useUpdateEndpoint } from '../api/queries';
import { WebhookEvent, WebhookStatus, type WebhookEndpointDto } from '../api/types';
import { MAX_URL_LENGTH, WEBHOOK_EVENT_HINT } from '../constants';
import { developerErrorText } from '../utils';
import { CheckboxList } from './checkbox-list';

const HTTPS = 'https://';

const endpointSchema = z.object({
  url: z
    .string()
    .trim()
    .refine((v) => URL.canParse(v) && v.startsWith(HTTPS), 'Nhập địa chỉ https hợp lệ'),
  events: z.array(z.enum(WebhookEvent)).min(1, 'Chọn ít nhất một sự kiện'),
  enabled: z.boolean()
});

const EVENT_OPTIONS = Object.values(WebhookEvent).map((e) => ({
  value: e,
  label: e,
  hint: WEBHOOK_EVENT_HINT[e],
  mono: true
}));

interface WebhookDialogProps {
  tenantId: string;
  // Edit mode when set
  endpoint?: WebhookEndpointDto;
  onClose: () => void;
  // Receives the signing secret, which the backend never returns again
  onCreated: (secret: string) => void;
}

export function WebhookDialog({ tenantId, endpoint, onClose, onCreated }: WebhookDialogProps) {
  const create = useCreateEndpoint(tenantId);
  const update = useUpdateEndpoint(tenantId);
  const pending = create.isPending || update.isPending;
  const form = useAppForm({
    defaultValues: {
      url: endpoint?.url ?? '',
      events: endpoint?.events ?? [WebhookEvent.TRADE_CREATED],
      enabled: endpoint?.status !== WebhookStatus.DISABLED
    },
    validators: { onSubmit: endpointSchema },
    onSubmit: async ({ value }) => {
      const input = { url: value.url.trim(), events: value.events };
      try {
        if (!endpoint) return onCreated(await create.mutateAsync(input));
        await update.mutateAsync({ id: endpoint.id, ...input, enabled: value.enabled });
        toast.success('Đã lưu endpoint');
        onClose();
      } catch (err) {
        toast.error(developerErrorText(err, 'Chưa lưu được endpoint'));
      }
    }
  });

  return (
    <ZModal
      open
      onOpenChange={(open) => !open && !pending && onClose()}
      tone='pri'
      icon={<Icons.zLink className='size-4' />}
      title={endpoint ? 'Sửa endpoint' : 'Thêm endpoint'}
      subtitle='Zentrix gửi mỗi sự kiện tới địa chỉ này, có chữ ký để sàn kiểm tra'
      footer={
        <>
          <ZButton onClick={onClose} disabled={pending}>
            Huỷ
          </ZButton>
          <ZButton variant='primary' disabled={pending} onClick={() => void form.handleSubmit()}>
            {pending && <Icons.spinner className='size-4 animate-spin' />}
            {endpoint ? 'Lưu thay đổi' : 'Thêm endpoint'}
          </ZButton>
        </>
      }
    >
      <form.Field name='url'>
        {(field) => (
          <ZTextField
            id='webhook-url'
            label='Địa chỉ nhận'
            type='url'
            inputMode='url'
            placeholder='https://api.san.example/hooks/zentrix'
            maxLength={MAX_URL_LENGTH}
            className='font-mono text-[12.5px]'
            value={field.state.value}
            onValueChange={field.handleChange}
            onBlur={field.handleBlur}
            errors={field.state.meta.errors}
          />
        )}
      </form.Field>
      <form.Field name='events'>
        {(field) => (
          <CheckboxList
            idPrefix='webhook-event'
            legend='Sự kiện'
            options={EVENT_OPTIONS}
            value={field.state.value}
            onChange={field.handleChange}
            error={field.state.meta.errors[0]?.message}
          />
        )}
      </form.Field>
      {endpoint && (
        <form.Field name='enabled'>
          {(field) => (
            <div className='flex items-center justify-between gap-3'>
              <label htmlFor='webhook-enabled' className='text-[13px] font-medium'>
                Gửi sự kiện tới endpoint này
              </label>
              <ZSwitch
                id='webhook-enabled'
                checked={field.state.value}
                onCheckedChange={field.handleChange}
              />
            </div>
          )}
        </form.Field>
      )}
    </ZModal>
  );
}
