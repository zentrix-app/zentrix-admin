'use client';

import * as React from 'react';
import { toast } from 'sonner';
import { z } from 'zod';
import { Icons } from '@/components/icons';
import { useAppForm } from '@/components/ui/tanstack-form';
import {
  ZButton,
  ZCard,
  ZCardBody,
  ZCardHeader,
  zFieldClass,
  zSpan,
  zText
} from '@/components/zentrix/primitives';
import type { TenantDto } from '@/features/tenants/api/types';
import { ZSwitch } from '@/components/zentrix/z-switch';
import { cn } from '@/lib/utils';
import { NotificationTemplateDto, TemplateLocale } from '../api/types';
import { DEFAULT_TEST_RECIPIENT, NOTIFY_MESSAGES, SAMPLE_VALUES } from '../constants';
import { TemplatePreview } from './template-preview';
import { VariableChips } from './variable-chips';

const recipientSchema = z.string().trim().email();

interface TemplateWorkspaceProps {
  template: NotificationTemplateDto;
  locale: TemplateLocale;
  tenant?: TenantDto;
}

// Editor + live preview; remount (key) per template/locale to reset the draft
export function TemplateWorkspace({ template, locale, tenant }: TemplateWorkspaceProps) {
  const bodyRef = React.useRef<HTMLTextAreaElement>(null);
  const defaults = { ...template.content[locale], enabled: template.enabled };
  const form = useAppForm({
    defaultValues: { ...defaults, testEmail: DEFAULT_TEST_RECIPIENT },
    onSubmit: () => {
      toast.info(NOTIFY_MESSAGES.saveNotWired);
    }
  });
  const values = { ...SAMPLE_VALUES[locale], tenant_name: tenant?.name ?? '' };

  const insertVariable = (token: string) => {
    const el = bodyRef.current;
    const body = form.getFieldValue('body');
    const start = el?.selectionStart ?? body.length;
    const end = el?.selectionEnd ?? body.length;
    form.setFieldValue('body', body.slice(0, start) + token + body.slice(end));
    requestAnimationFrame(() => {
      el?.focus();
      el?.setSelectionRange(start + token.length, start + token.length);
    });
  };

  const sendTest = () => {
    if (!recipientSchema.safeParse(form.getFieldValue('testEmail')).success) {
      toast.error(NOTIFY_MESSAGES.invalidRecipient);
      return;
    }
    toast.info(NOTIFY_MESSAGES.testSendNotWired);
  };

  const restoreDefaults = () => {
    form.setFieldValue('subject', defaults.subject);
    form.setFieldValue('body', defaults.body);
    toast.info(NOTIFY_MESSAGES.restored);
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    e.stopPropagation();
    void form.handleSubmit();
  };

  return (
    <>
      <ZCard aria-label='Soạn mẫu' span={5}>
        <form onSubmit={submit} noValidate className='contents'>
          <ZCardHeader
            title={template.name}
            action={
              <form.AppField name='enabled'>
                {(field) => (
                  <label htmlFor='tpl-enabled' className='flex items-center gap-2.5 text-[12px]'>
                    <ZSwitch
                      id='tpl-enabled'
                      checked={field.state.value}
                      onCheckedChange={field.handleChange}
                    />
                    Bật
                  </label>
                )}
              </form.AppField>
            }
          />
          <ZCardBody className='gap-4'>
            <form.AppField name='subject'>
              {(field) => (
                <div>
                  <label htmlFor='tpl-subject' className={zText.label}>
                    Tiêu đề
                  </label>
                  <input
                    id='tpl-subject'
                    className={zFieldClass}
                    value={field.state.value}
                    onChange={(e) => field.handleChange(e.target.value)}
                    onBlur={field.handleBlur}
                  />
                </div>
              )}
            </form.AppField>
            <form.AppField name='body'>
              {(field) => (
                <div>
                  <label htmlFor='tpl-body' className={zText.label}>
                    Nội dung
                  </label>
                  <textarea
                    id='tpl-body'
                    ref={bodyRef}
                    className={cn(zFieldClass, 'h-[200px] resize-y py-3 leading-[1.6]')}
                    value={field.state.value}
                    onChange={(e) => field.handleChange(e.target.value)}
                    onBlur={field.handleBlur}
                  />
                </div>
              )}
            </form.AppField>
            <VariableChips variables={template.variables} onInsert={insertVariable} />
            <div className='flex flex-wrap items-end gap-2'>
              <form.AppField name='testEmail'>
                {(field) => (
                  <div className='flex-[1_1_200px]'>
                    <label htmlFor='tpl-test-email' className={zText.label}>
                      Gửi thử tới
                    </label>
                    <input
                      id='tpl-test-email'
                      type='email'
                      className={zFieldClass}
                      value={field.state.value}
                      onChange={(e) => field.handleChange(e.target.value)}
                    />
                  </div>
                )}
              </form.AppField>
              <ZButton onClick={sendTest}>
                <Icons.zSend aria-hidden='true' /> Gửi thử
              </ZButton>
            </div>
            <div className='flex flex-wrap justify-end gap-2.5'>
              <ZButton onClick={restoreDefaults}>Khôi phục mặc định</ZButton>
              <ZButton type='submit' variant='primary'>
                Lưu mẫu
              </ZButton>
            </div>
          </ZCardBody>
        </form>
      </ZCard>
      <form.Subscribe selector={(s) => [s.values.subject, s.values.body] as const}>
        {([subject, body]) => (
          <TemplatePreview
            className={zSpan(4)}
            subject={subject}
            body={body}
            values={values}
            tenant={tenant}
            highlightVariable={template.highlightVariable}
          />
        )}
      </form.Subscribe>
    </>
  );
}
