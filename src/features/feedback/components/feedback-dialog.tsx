'use client';

import * as React from 'react';
import { toast } from 'sonner';
import { useAppForm } from '@/components/ui/tanstack-form';
import { FormDialog } from '@/components/zentrix/form-dialog';
import { ZSegmented, zFieldClass, zText } from '@/components/zentrix/primitives';
import { apiErrorMessage } from '@/lib/api-error';
import { submitFresh } from '@/lib/form-submit';
import { cn } from '@/lib/utils';
import { useSubmitFeedback } from '../api/queries';
import { feedbackDraftSchema } from '../api/schema';
import type { FeedbackDraft, FeedbackTarget } from '../api/types';
import { KIND_OPTIONS, MESSAGE_MAX, MESSAGE_PLACEHOLDER } from '../constants';
import { readPageLocation } from '../lib/page-location';
import { LocationField } from './location-field';

const ERROR_MESSAGE = {
  429: 'Bạn gửi quá nhanh, hãy thử lại sau một phút',
  // GitHub refused or did not answer
  502: 'Chưa gửi được góp ý, nội dung vẫn còn trong ô. Hãy thử lại sau'
};
const NOTE_ID = 'feedback-message-note';

interface FeedbackDialogProps {
  // Kept by the parent, because the form unmounts while an element is picked
  draft: FeedbackDraft;
  onDraftChange: (draft: FeedbackDraft) => void;
  target: FeedbackTarget | null;
  onPick: () => void;
  onClear: () => void;
  onSent: () => void;
  onClose: () => void;
}

export function FeedbackDialog(props: FeedbackDialogProps) {
  const { draft, onDraftChange, target, onPick, onClear, onSent, onClose } = props;
  const submit = useSubmitFeedback();
  const [currentPage] = React.useState(readPageLocation);
  const [defaultValues] = React.useState(draft);
  const page = target?.page ?? currentPage;

  const form = useAppForm({
    defaultValues,
    validators: { onSubmit: feedbackDraftSchema },
    listeners: {
      onChange: ({ formApi }) => onDraftChange(formApi.state.values)
    },
    onSubmit: async ({ value }) => {
      try {
        const { issueNumber } = await submit.mutateAsync({
          kind: value.kind,
          message: value.message.trim(),
          pagePath: page.path,
          viewport: `${window.innerWidth}x${window.innerHeight}`,
          element: target?.element
        });
        toast.success(`Đã gửi góp ý #${issueNumber}`);
        onSent();
      } catch (err) {
        // The dialog stays open with the text in it
        toast.error(apiErrorMessage(err, 'Chưa gửi được góp ý', ERROR_MESSAGE));
      }
    }
  });

  return (
    <FormDialog
      title='Góp ý cho trang quản trị'
      description='Gửi thẳng cho đội kỹ thuật, kèm trang đang mở, vị trí đã chọn, trình duyệt, ID và vai trò của bạn.'
      submitLabel='Gửi góp ý'
      pendingLabel='Đang gửi…'
      pending={submit.isPending}
      onSubmit={() => void submitFresh(form)}
      onClose={onClose}
    >
      <form.Field name='kind'>
        {(field) => (
          <ZSegmented
            ariaLabel='Loại góp ý'
            value={field.state.value}
            onValueChange={field.handleChange}
            options={KIND_OPTIONS}
            className='self-start'
          />
        )}
      </form.Field>
      <LocationField
        page={page}
        element={target?.element}
        disabled={submit.isPending}
        onPick={onPick}
        onClear={onClear}
      />
      <form.Field name='message'>
        {(field) => {
          const error = field.state.meta.errors[0]?.message;
          return (
            <div>
              <label htmlFor='feedback-message' className={zText.label}>
                Nội dung
              </label>
              <form.Subscribe selector={(state) => state.values.kind}>
                {(kind) => (
                  <textarea
                    id='feedback-message'
                    rows={5}
                    maxLength={MESSAGE_MAX}
                    placeholder={MESSAGE_PLACEHOLDER[kind]}
                    value={field.state.value}
                    onChange={(e) => field.handleChange(e.target.value)}
                    onBlur={field.handleBlur}
                    disabled={submit.isPending}
                    aria-invalid={!!error}
                    aria-describedby={NOTE_ID}
                    className={cn(zFieldClass, 'h-auto resize-y py-2.5 text-[13px]')}
                  />
                )}
              </form.Subscribe>
              <p
                id={NOTE_ID}
                className={cn(
                  'mt-1.5 mb-0 text-[11px]',
                  error ? 'text-z-down-text' : 'text-z-muted'
                )}
              >
                {error ?? 'Không nhập mật khẩu, mã xác thực hay giấy tờ của thành viên.'}
              </p>
            </div>
          );
        }}
      </form.Field>
    </FormDialog>
  );
}
