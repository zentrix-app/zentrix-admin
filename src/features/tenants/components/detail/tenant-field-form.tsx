'use client';

import * as React from 'react';
import { useStore } from '@tanstack/react-form';
import { toast } from 'sonner';
import { z } from 'zod';
import { useAppForm } from '@/components/ui/tanstack-form';
import { ZCard, ZCardBody, ZCardHeader } from '@/components/zentrix/primitives';
import { apiErrorMessage } from '@/lib/api-error';
import type { UpdateTenantBody } from '@/lib/services/tenant-admin.service';
import { useUpdateTenant } from '../../api/admin-queries';
import { useLatestTenant } from '../../api/queries';
import type { TenantDto } from '../../api/types';
import { useEditConflict } from '../../hooks/use-edit-conflict';
import { WizardTextField } from '../wizard/wizard-fields';
import { nameSchema } from '../wizard/wizard-schemas';
import { EditConflictNotice } from './edit-conflict-notice';
import { FormActions } from './form-actions';

const EMAIL_MAX = 255;

type TenantField = 'name' | 'billingEmail';

interface TenantFieldMeta {
  label: string;
  title: string;
  subtitle: string;
  hint?: string;
  placeholder?: string;
  type?: string;
  schema: z.ZodType<string, string>;
  body: (value: string) => UpdateTenantBody;
}

const FIELD_META: Record<TenantField, TenantFieldMeta> = {
  name: {
    label: 'Tên sàn',
    title: 'Đổi tên sàn',
    subtitle: 'Tên hiển thị cho đại lý và trader',
    schema: nameSchema,
    body: (name) => ({ name })
  },
  billingEmail: {
    label: 'Email',
    title: 'Email nhận hoá đơn',
    subtitle: 'Zentrix gửi hoá đơn tới địa chỉ này mỗi khi phát hành',
    hint: 'Để trống thì hoá đơn không được gửi qua email, bạn phải tự báo cho sàn',
    placeholder: 'ketoan@san.example',
    type: 'email',
    schema: z
      .string()
      .trim()
      .max(EMAIL_MAX, `Email tối đa ${EMAIL_MAX} ký tự`)
      .refine((v) => !v || z.email().safeParse(v).success, 'Email không hợp lệ'),
    body: (billing_email) => ({ billing_email })
  }
};

interface TenantFieldFormProps {
  tenant: TenantDto;
  field: TenantField;
}

// One tenant setting, saved on its own
export function TenantFieldForm({ tenant, field }: TenantFieldFormProps) {
  const meta = FIELD_META[field];
  const current = tenant[field];
  const update = useUpdateTenant(tenant.id);
  const latestTenant = useLatestTenant(tenant.id);
  // Value the admin saw when editing began
  const [opened, setOpened] = React.useState(current);
  const form = useAppForm({
    defaultValues: { [field]: opened } as Record<TenantField, string>,
    onSubmit: async ({ value }) => {
      const next = value[field].trim();
      try {
        // Somebody changed it meanwhile: send nothing, the conflict notice shows up
        if ((await latestTenant())?.[field] !== opened) return;
        await update.mutateAsync(meta.body(next));
        toast.success(`Đã lưu ${meta.label.toLowerCase()}`);
        load(next);
      } catch (err) {
        toast.error(apiErrorMessage(err, `Không lưu được ${meta.label.toLowerCase()}`));
      }
    }
  });
  const load = (value: string) => {
    setOpened(value);
    form.reset({ [field]: value } as Record<TenantField, string>);
  };
  const { values, isSubmitting: busy } = useStore(form.store, (s) => s);
  const dirty = values[field].trim() !== opened;
  const conflicted = useEditConflict({
    changedCount: current === opened ? 0 : 1,
    dirty,
    busy,
    load: () => load(current)
  });

  return (
    <ZCard aria-label={meta.title}>
      <ZCardHeader title={meta.title} subtitle={meta.subtitle} />
      <ZCardBody>
        <form.AppForm>
          <form.Form className='flex flex-col'>
            {conflicted && (
              <EditConflictNotice
                items={[{ label: meta.label, value: current || 'trống' }]}
                onLoadServer={() => load(current)}
                onKeepMine={() => setOpened(current)}
              />
            )}
            <form.AppField name={field} validators={{ onSubmit: meta.schema }}>
              {() => (
                <WizardTextField
                  label={meta.label}
                  hint={meta.hint}
                  placeholder={meta.placeholder}
                  type={meta.type}
                />
              )}
            </form.AppField>
            <FormActions
              dirty={dirty}
              busy={busy}
              blocked={conflicted}
              onReset={() => load(current)}
            />
          </form.Form>
        </form.AppForm>
      </ZCardBody>
    </ZCard>
  );
}
