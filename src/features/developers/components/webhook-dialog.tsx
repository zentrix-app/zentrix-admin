'use client';

import * as React from 'react';
import { z } from 'zod';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog';
import { useAppForm } from '@/components/ui/tanstack-form';
import { ZButton, zFieldClass, zText } from '@/components/zentrix/primitives';
import { ZSwitch } from '@/components/zentrix/z-switch';
import { cn } from '@/lib/utils';
import { WebhookEvent, type WebhookEndpointDto } from '../api/types';
import { WEBHOOK_EVENT_HINT } from '../constants';
import { CheckboxList } from './checkbox-list';

const HTTPS = 'https://';

const endpointSchema = z.object({
  url: z
    .string()
    .trim()
    .url('URL không hợp lệ')
    .refine((v) => v.startsWith(HTTPS), 'Endpoint phải dùng HTTPS'),
  events: z.array(z.enum(WebhookEvent)).min(1, 'Chọn ít nhất một sự kiện'),
  enabled: z.boolean()
});

export type EndpointValues = z.infer<typeof endpointSchema>;

const EVENT_OPTIONS = Object.values(WebhookEvent).map((e) => ({
  value: e,
  label: e,
  hint: WEBHOOK_EVENT_HINT[e],
  mono: true
}));

interface WebhookDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  // Edit mode when set
  endpoint: WebhookEndpointDto | null;
  initialValues: EndpointValues;
  onSave: (values: EndpointValues) => void;
}

export function WebhookDialog({
  open,
  onOpenChange,
  endpoint,
  initialValues,
  onSave
}: WebhookDialogProps) {
  const form = useAppForm({
    defaultValues: initialValues,
    validators: { onSubmit: endpointSchema },
    onSubmit: ({ value }) => {
      onSave({ ...value, url: value.url.trim() });
      onOpenChange(false);
    }
  });

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    e.stopPropagation();
    void form.handleSubmit();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='bg-z-surface border-z-card-line text-z-fg shadow-z-pop rounded-xl p-6 sm:max-w-[520px]'>
        <DialogHeader>
          <DialogTitle className='text-[16px] font-semibold'>
            {endpoint ? 'Sửa endpoint' : 'Thêm endpoint'}
          </DialogTitle>
          <DialogDescription className='text-z-muted text-[13px]'>
            Zentrix gửi POST có chữ ký HMAC tới URL này mỗi khi sự kiện xảy ra.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className='flex flex-col gap-4' noValidate>
          <form.AppField name='url'>
            {(field) => (
              <div>
                <label htmlFor='webhook-url' className={zText.label}>
                  URL endpoint
                </label>
                <input
                  id='webhook-url'
                  type='url'
                  inputMode='url'
                  autoComplete='off'
                  placeholder='https://api.san-cua-ban.com/hooks/zentrix'
                  className={cn(zFieldClass, 'font-mono text-[12.5px]')}
                  value={field.state.value}
                  onChange={(e) => field.handleChange(e.target.value)}
                  onBlur={field.handleBlur}
                  aria-invalid={field.state.meta.errors.length > 0}
                />
                {field.state.meta.errors[0] && (
                  <p className='text-z-down-text mt-1.5 mb-0 text-[12px]'>
                    {field.state.meta.errors[0].message}
                  </p>
                )}
              </div>
            )}
          </form.AppField>
          <form.AppField name='events'>
            {(field) => (
              <CheckboxList
                idPrefix='webhook-event'
                legend='Sự kiện đăng ký'
                options={EVENT_OPTIONS}
                value={field.state.value}
                onChange={field.handleChange}
                error={field.state.meta.errors[0]?.message}
              />
            )}
          </form.AppField>
          <form.AppField name='enabled'>
            {(field) => (
              <div className='flex items-center justify-between gap-3'>
                <label htmlFor='webhook-enabled' className='text-[13px] font-medium'>
                  Bật gửi sự kiện
                </label>
                <ZSwitch
                  id='webhook-enabled'
                  checked={field.state.value}
                  onCheckedChange={field.handleChange}
                />
              </div>
            )}
          </form.AppField>
          <DialogFooter className='gap-2.5'>
            <ZButton onClick={() => onOpenChange(false)}>Huỷ</ZButton>
            <ZButton type='submit' variant='primary'>
              {endpoint ? 'Lưu thay đổi' : 'Thêm endpoint'}
            </ZButton>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
