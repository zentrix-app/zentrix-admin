import { formatAuditTime } from '@/features/team/utils/audit-format';
import { cn } from '@/lib/utils';
import { MessageAuthor, type TicketMessageDto } from '../api/types';

export function TicketMessages({ messages }: { messages: TicketMessageDto[] }) {
  return (
    // A reversed column starts scrolled to its end, where the newest message is
    <div className='border-z-line-soft bg-z-sunken flex max-h-[52dvh] flex-col-reverse overflow-y-auto rounded-[14px] border'>
      <ol aria-label='Tin nhắn' className='m-0 flex list-none flex-col gap-3 p-3.5'>
        {messages.map((m) => {
          const fromAdmin = m.from === MessageAuthor.ADMIN;
          return (
            <li
              key={m.id}
              className={cn(
                'flex max-w-[85%] flex-col gap-1',
                fromAdmin ? 'items-end self-end' : 'items-start'
              )}
            >
              <span className='text-z-muted text-[11px]'>
                {m.authorName} · {formatAuditTime(m.createdAt)}
              </span>
              <p
                className={cn(
                  'm-0 max-w-full rounded-[14px] px-3.5 py-2.5 text-[13px] break-words whitespace-pre-wrap',
                  fromAdmin
                    ? 'bg-z-primary-soft text-z-fg'
                    : 'bg-z-surface border-z-line-soft border'
                )}
              >
                {m.body}
              </p>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
