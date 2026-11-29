'use client';

import * as React from 'react';
import { z } from 'zod';
import { Icons } from '@/components/icons';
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
import { ApiKeyStatus, ApiScope, type ApiKeyDto } from '../api/types';
import { API_KEY_PREFIX, API_SCOPE_META, MIN_KEY_NAME } from '../constants';
import { generateSampleSecret, keyPrefix } from '../utils';
import { CheckboxList } from './checkbox-list';
import { SecretOnce } from './secret-once';

const keySchema = z.object({
  name: z.string().trim().min(MIN_KEY_NAME, `Tên tối thiểu ${MIN_KEY_NAME} ký tự`),
  scopes: z.array(z.enum(ApiScope)).min(1, 'Chọn ít nhất một quyền')
});

type KeyValues = z.infer<typeof keySchema>;

const DEFAULT_VALUES: KeyValues = { name: '', scopes: [ApiScope.TRADES_READ] };
const SCOPE_OPTIONS = Object.values(ApiScope).map((s) => ({
  value: s,
  label: s,
  hint: `${API_SCOPE_META[s].label} · ${API_SCOPE_META[s].hint}`,
  mono: true
}));

interface CreateKeyDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  tenantCode: string;
  onCreated: (key: ApiKeyDto) => void;
}

export function CreateKeyDialog({
  open,
  onOpenChange,
  tenantCode,
  onCreated
}: CreateKeyDialogProps) {
  // Full secret lives only in this state until the dialog closes
  const [secret, setSecret] = React.useState<string | null>(null);

  const form = useAppForm({
    defaultValues: DEFAULT_VALUES,
    validators: { onSubmit: keySchema },
    onSubmit: ({ value }) => {
      const generated = generateSampleSecret(API_KEY_PREFIX);
      onCreated({
        id: `key_${Date.now().toString(36)}`,
        tenantCode,
        name: value.name.trim(),
        prefix: keyPrefix(generated, API_KEY_PREFIX),
        scopes: value.scopes,
        createdAt: new Date().toISOString().slice(0, 10),
        status: ApiKeyStatus.ACTIVE
      });
      setSecret(generated);
    }
  });

  const close = (next: boolean) => {
    if (next) return onOpenChange(true);
    setSecret(null);
    form.reset();
    onOpenChange(false);
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    e.stopPropagation();
    void form.handleSubmit();
  };

  return (
    <Dialog open={open} onOpenChange={close}>
      <DialogContent className='bg-z-surface border-z-card-line text-z-fg shadow-z-pop rounded-xl p-6 sm:max-w-[500px]'>
        <DialogHeader>
          <DialogTitle className='text-[16px] font-semibold'>
            {secret ? 'API key đã tạo' : 'Tạo API key'}
          </DialogTitle>
          <DialogDescription className='text-z-muted text-[13px]'>
            {secret
              ? 'Sao chép khoá ngay bây giờ. Zentrix không hiển thị lại khoá đầy đủ.'
              : 'Khoá dùng cho backend của sàn gọi Zentrix API. Chỉ cấp quyền cần thiết.'}
          </DialogDescription>
        </DialogHeader>
        {secret ? (
          <>
            <SecretOnce id='new-api-key' label='API key' value={secret} />
            <DialogFooter>
              <ZButton variant='primary' onClick={() => close(false)}>
                Tôi đã lưu khoá
              </ZButton>
            </DialogFooter>
          </>
        ) : (
          <form onSubmit={submit} className='flex flex-col gap-4' noValidate>
            <form.AppField name='name'>
              {(field) => (
                <div>
                  <label htmlFor='api-key-name' className={zText.label}>
                    Tên khoá
                  </label>
                  <input
                    id='api-key-name'
                    autoComplete='off'
                    placeholder='VD: Backend đồng bộ lệnh'
                    className={zFieldClass}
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
            <form.AppField name='scopes'>
              {(field) => (
                <CheckboxList
                  idPrefix='api-scope'
                  legend='Quyền (scope)'
                  options={SCOPE_OPTIONS}
                  value={field.state.value}
                  onChange={field.handleChange}
                  error={field.state.meta.errors[0]?.message}
                />
              )}
            </form.AppField>
            <DialogFooter className='gap-2.5'>
              <ZButton onClick={() => close(false)}>Huỷ</ZButton>
              <ZButton type='submit' variant='primary'>
                <Icons.add className='size-4' aria-hidden='true' /> Tạo khoá
              </ZButton>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
