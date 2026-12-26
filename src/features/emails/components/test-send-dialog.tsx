'use client';

import * as React from 'react';
import { toast } from 'sonner';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog';
import { useAppForm } from '@/components/ui/tanstack-form';
import { ZButton } from '@/components/zentrix/primitives';
import { ZTextField } from '@/components/zentrix/z-text-field';
import { useCurrentAdmin } from '@/features/team/hooks/use-current-admin';
import { apiErrorMessage } from '@/lib/api-error';
import { submitFresh } from '@/lib/form-submit';
import { useSendTestEmail } from '../api/queries';
import type { EmailContent, EmailTemplateDto } from '../api/types';
import { MANUAL_QUOTA_MESSAGE, REJECTED_MESSAGE } from '../constants';
import { testRecipientSchema } from '../schema';

interface TestSendDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  template: EmailTemplateDto;
  // Text on screen, saved or not
  content: EmailContent;
}

export function TestSendDialog({ open, onOpenChange, template, content }: TestSendDialogProps) {
  const { admin } = useCurrentAdmin();
  const send = useSendTestEmail();
  const form = useAppForm({
    defaultValues: { recipient: admin?.email ?? '' },
    validators: { onSubmit: testRecipientSchema },
    onSubmit: async ({ value }) => {
      const recipient = value.recipient.trim();
      try {
        await send.mutateAsync({ key: template.key, recipient, content });
        toast.success(`Đã gửi thử tới ${recipient}`);
        onOpenChange(false);
      } catch (err) {
        toast.error(
          apiErrorMessage(err, 'Chưa gửi thử được', {
            422: REJECTED_MESSAGE,
            429: MANUAL_QUOTA_MESSAGE
          })
        );
      }
    }
  });

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    e.stopPropagation();
    void submitFresh(form);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='bg-z-surface border-z-card-line text-z-fg shadow-z-pop gap-5 rounded-[20px] p-6 sm:max-w-[420px]'>
        <DialogHeader>
          <DialogTitle className='text-[17px] font-bold'>Gửi thử “{template.name}”</DialogTitle>
          <DialogDescription className='text-z-muted text-[12px]'>
            Gửi nội dung đang hiện trên màn hình với dữ liệu mẫu, kể cả phần chưa lưu.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className='flex flex-col gap-4' noValidate>
          <form.AppField name='recipient'>
            {(field) => (
              <ZTextField
                id='email-test-recipient'
                type='email'
                label='Gửi tới'
                value={field.state.value}
                errors={field.state.meta.errors}
                onValueChange={field.handleChange}
              />
            )}
          </form.AppField>
          <DialogFooter className='gap-2'>
            <ZButton onClick={() => onOpenChange(false)}>Huỷ</ZButton>
            <ZButton type='submit' variant='primary' disabled={send.isPending}>
              {send.isPending ? 'Đang gửi…' : 'Gửi thử'}
            </ZButton>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
