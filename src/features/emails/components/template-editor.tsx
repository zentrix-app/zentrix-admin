'use client';

import * as React from 'react';
import { useStore } from '@tanstack/react-form';
import { toast } from 'sonner';
import { useAppForm } from '@/components/ui/tanstack-form';
import { ZButton, ZCard, ZCardBody, ZCardHeader } from '@/components/zentrix/primitives';
import { ZConfirm } from '@/components/zentrix/z-confirm';
import { apiErrorMessage } from '@/lib/api-error';
import { submitFresh } from '@/lib/form-submit';
import { useResetEmailContent, useSaveEmailContent } from '../api/queries';
import type { EmailTemplateDto } from '../api/types';
import { emailContentSchema, sameContent } from '../schema';
import { BodyField, NoteField, SubjectField, TitleField, VariableList } from './content-fields';
import { EnabledToggle } from './enabled-toggle';
import { TemplatePreview } from './template-preview';
import { TestSendDialog } from './test-send-dialog';

const FIELDS = [
  { name: 'subject', Field: SubjectField },
  { name: 'title', Field: TitleField },
  { name: 'body', Field: BodyField },
  { name: 'note', Field: NoteField }
] as const;

interface TemplateEditorProps {
  template: EmailTemplateDto;
  onDirtyChange: (dirty: boolean) => void;
}

export function TemplateEditor({ template, onDirtyChange }: TemplateEditorProps) {
  const save = useSaveEmailContent();
  const reset = useResetEmailContent();
  const [askingReset, setAskingReset] = React.useState(false);
  const [testing, setTesting] = React.useState(false);
  const schema = React.useMemo(() => emailContentSchema(template.variables), [template.variables]);

  const form = useAppForm({
    defaultValues: template.content,
    validators: { onSubmit: schema },
    onSubmit: async ({ value }) => {
      const content = schema.parse(value);
      try {
        await save.mutateAsync({ key: template.key, content });
        form.reset(content);
        toast.success(`Đã lưu “${template.name}”, áp dụng từ email kế tiếp`);
      } catch (err) {
        toast.error(apiErrorMessage(err, 'Chưa lưu được mẫu email'));
      }
    }
  });
  const content = useStore(form.store, (s) => s.values);
  const dirty = !sameContent(content, template.content);
  React.useEffect(() => onDirtyChange(dirty), [dirty, onDirtyChange]);

  const restoreDefault = async () => {
    try {
      await reset.mutateAsync(template.key);
      form.reset(template.defaultContent);
      setAskingReset(false);
      toast.success('Đã khôi phục nội dung mặc định');
    } catch (err) {
      toast.error(apiErrorMessage(err, 'Chưa khôi phục được'));
    }
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    void submitFresh(form);
  };

  return (
    <>
      <ZCard span={4} aria-label='Sửa nội dung' className='self-start'>
        <ZCardHeader
          title={template.name}
          subtitle={template.updatedBy ? `Sửa lần cuối: ${template.updatedBy}` : 'Chưa ai sửa'}
          action={<EnabledToggle template={template} />}
        />
        <ZCardBody>
          <form onSubmit={submit} className='flex flex-col gap-4' noValidate>
            {FIELDS.map(({ name, Field }) => (
              <form.AppField key={name} name={name}>
                {(field) => (
                  <Field
                    id={`email-${name}`}
                    value={field.state.value}
                    errors={field.state.meta.errors}
                    onValueChange={field.handleChange}
                  />
                )}
              </form.AppField>
            ))}
            <VariableList variables={template.variables} />
            <div className='flex flex-wrap gap-2'>
              <ZButton type='submit' variant='primary' disabled={!dirty || save.isPending}>
                {save.isPending ? 'Đang lưu…' : 'Lưu'}
              </ZButton>
              <ZButton onClick={() => setTesting(true)}>Gửi thử</ZButton>
              {template.customized && (
                <ZButton variant='ghost' onClick={() => setAskingReset(true)}>
                  Khôi phục mặc định
                </ZButton>
              )}
            </div>
          </form>
        </ZCardBody>
      </ZCard>
      <TemplatePreview template={template} content={content} />
      <TestSendDialog
        open={testing}
        onOpenChange={setTesting}
        template={template}
        content={content}
      />
      <ZConfirm
        open={askingReset}
        onOpenChange={setAskingReset}
        title='Khôi phục nội dung mặc định?'
        description={`Nội dung đã sửa của “${template.name}” sẽ bị xoá và email dùng lại bản gốc.`}
        confirmLabel='Khôi phục'
        pending={reset.isPending}
        onConfirm={() => void restoreDefault()}
      />
    </>
  );
}
