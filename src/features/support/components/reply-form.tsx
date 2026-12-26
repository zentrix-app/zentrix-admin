'use client';

import { toast } from 'sonner';
import { Icons } from '@/components/icons';
import { useAppForm } from '@/components/ui/tanstack-form';
import { ZButton, zFieldClass, zText } from '@/components/zentrix/primitives';
import { cn } from '@/lib/utils';
import { useReplyTicket } from '../api/queries';
import { MESSAGE_MAX, supportErrorText } from '../constants';

export function ReplyForm({ ticketId }: { ticketId: string }) {
  const reply = useReplyTicket();
  const form = useAppForm({
    defaultValues: { body: '' },
    onSubmit: async ({ value }) => {
      try {
        await reply.mutateAsync({ id: ticketId, body: value.body.trim() });
        toast.success('Đã gửi trả lời');
        form.reset();
      } catch (err) {
        toast.error(supportErrorText(err, 'Chưa gửi được trả lời'));
      }
    }
  });

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        void form.handleSubmit();
      }}
    >
      <form.Field name='body'>
        {(field) => (
          <>
            <label htmlFor='ticket-reply' className={zText.label}>
              Trả lời
            </label>
            <textarea
              id='ticket-reply'
              rows={4}
              maxLength={MESSAGE_MAX}
              value={field.state.value}
              onChange={(e) => field.handleChange(e.target.value)}
              onBlur={field.handleBlur}
              disabled={reply.isPending}
              className={cn(zFieldClass, 'h-auto resize-y py-2.5 text-[13px]')}
            />
            <div className='mt-2.5 flex flex-wrap items-center justify-between gap-2.5'>
              <span className='text-z-muted text-[11px]'>
                Thành viên thấy người gửi là &quot;Zentrix&quot;, không thấy tên bạn
              </span>
              <ZButton
                type='submit'
                variant='primary'
                disabled={!field.state.value.trim() || reply.isPending}
              >
                {reply.isPending ? <Icons.spinner className='animate-spin' /> : <Icons.send />}
                Gửi trả lời
              </ZButton>
            </div>
          </>
        )}
      </form.Field>
    </form>
  );
}
