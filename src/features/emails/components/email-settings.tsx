'use client';

import * as React from 'react';
import { toast } from 'sonner';
import { Skeleton } from '@/components/ui/skeleton';
import { useAppForm } from '@/components/ui/tanstack-form';
import { LoadErrorCard } from '@/components/zentrix/load-error';
import { ZButton, ZCard, ZCardBody, ZCardHeader } from '@/components/zentrix/primitives';
import { ZTextField } from '@/components/zentrix/z-text-field';
import { apiErrorMessage } from '@/lib/api-error';
import { submitFresh } from '@/lib/form-submit';
import { useEmailSettings, useSaveEmailSettings } from '../api/queries';
import type { EmailSettingsDto } from '../api/types';
import { emailSettingsSchema } from '../schema';

function SenderForm({ settings }: { settings: EmailSettingsDto }) {
  const save = useSaveEmailSettings();
  const form = useAppForm({
    defaultValues: { fromName: settings.fromName, fromEmail: settings.fromEmail },
    validators: { onSubmit: emailSettingsSchema },
    onSubmit: async ({ value }) => {
      try {
        await save.mutateAsync({
          from_name: value.fromName.trim(),
          from_email: value.fromEmail.trim()
        });
        toast.success('Đã lưu người gửi. Hãy gửi thử một email để kiểm tra.');
      } catch (err) {
        toast.error(apiErrorMessage(err, 'Chưa lưu được người gửi'));
      }
    }
  });

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    void submitFresh(form);
  };

  return (
    <form onSubmit={submit} className='flex max-w-[460px] flex-col gap-4' noValidate>
      <form.AppField name='fromName'>
        {(field) => (
          <ZTextField
            id='email-from-name'
            label='Tên người gửi'
            placeholder={settings.defaultFromName}
            hint='Để trống thì dùng tên mặc định của máy chủ'
            value={field.state.value}
            errors={field.state.meta.errors}
            onValueChange={field.handleChange}
          />
        )}
      </form.AppField>
      <form.AppField name='fromEmail'>
        {(field) => (
          <ZTextField
            id='email-from-email'
            type='email'
            label='Địa chỉ gửi'
            placeholder={settings.defaultFromEmail}
            hint='Tên miền phải được xác minh ở nhà cung cấp email. Nếu địa chỉ này bị từ chối, hệ thống tự gửi bằng địa chỉ mặc định.'
            value={field.state.value}
            errors={field.state.meta.errors}
            onValueChange={field.handleChange}
          />
        )}
      </form.AppField>
      <div>
        <ZButton type='submit' variant='primary' disabled={save.isPending}>
          {save.isPending ? 'Đang lưu…' : 'Lưu'}
        </ZButton>
      </div>
    </form>
  );
}

export function EmailSettings() {
  const query = useEmailSettings();
  if (query.isLoading) return <Skeleton className='h-72 w-full rounded-[20px]' />;
  if (!query.data) return <LoadErrorCard title='Không tải được cài đặt người gửi' query={query} />;
  return (
    <ZCard aria-label='Người gửi'>
      <ZCardHeader
        title='Người gửi'
        subtitle={
          query.data.updatedBy
            ? `Sửa lần cuối: ${query.data.updatedBy}`
            : 'Áp dụng cho mọi email, kể cả mã đăng nhập'
        }
      />
      <ZCardBody>
        <SenderForm settings={query.data} />
      </ZCardBody>
    </ZCard>
  );
}
