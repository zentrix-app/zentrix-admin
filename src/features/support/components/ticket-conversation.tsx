'use client';

import * as React from 'react';
import Link from 'next/link';
import { toast } from 'sonner';
import { Icons } from '@/components/icons';
import { Skeleton } from '@/components/ui/skeleton';
import { LoadError } from '@/components/zentrix/load-error';
import {
  ZButton,
  ZCard,
  ZCardBody,
  ZNote,
  ZPill,
  zText,
  zTouchText
} from '@/components/zentrix/primitives';
import { ZConfirm } from '@/components/zentrix/z-confirm';
import { membersHref } from '@/features/members/constants';
import { Capability } from '@/features/team/capabilities';
import { useCurrentAdmin } from '@/features/team/hooks/use-current-admin';
import { hasFailed } from '@/lib/query-group';
import { cn } from '@/lib/utils';
import { useCloseTicket, useTicket } from '../api/queries';
import { TicketStatus, type TicketDetailDto } from '../api/types';
import { categoryLabel, referenceHref, supportErrorText, TICKET_STATUS_META } from '../constants';
import { ReplyForm } from './reply-form';
import { TicketMessages } from './ticket-messages';

function TicketHead({ ticket, tenantName }: { ticket: TicketDetailDto; tenantName: string }) {
  const status = TICKET_STATUS_META[ticket.status];
  return (
    <div className='min-w-0 flex-1'>
      <h2 className='m-0 text-[15px] font-semibold break-words'>{ticket.subject}</h2>
      <div className='text-z-muted mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[12px]'>
        <ZPill tone={status.tone} dot>
          {status.label}
        </ZPill>
        <Link href={membersHref(ticket.memberName)} className={cn(zText.link, zTouchText)}>
          {ticket.memberName}
        </Link>
        <span>
          {tenantName} · {categoryLabel(ticket.category)}
        </span>
        {ticket.reference && (
          <span>
            Mã liên quan:{' '}
            <Link
              href={referenceHref(ticket.reference)}
              className={cn(zText.link, zTouchText, 'inline-block font-mono break-all')}
            >
              {ticket.reference}
            </Link>
          </span>
        )}
      </div>
    </div>
  );
}

interface TicketConversationProps {
  ticketId: string;
  tenantName: (code: string) => string;
  // Back to the queue on narrow screens
  onBack: () => void;
}

export function TicketConversation({ ticketId, tenantName, onBack }: TicketConversationProps) {
  const query = useTicket(ticketId);
  const { can } = useCurrentAdmin();
  const close = useCloseTicket();
  const [closing, setClosing] = React.useState(false);
  const ticket = query.data;
  const isClosed = ticket?.status === TicketStatus.CLOSED;
  const canAnswer = !!ticket && !isClosed && can(Capability.ANSWER_SUPPORT, ticket.tenantId);

  const confirmClose = async () => {
    try {
      await close.mutateAsync(ticketId);
      toast.success('Đã đóng yêu cầu');
    } catch (err) {
      toast.error(supportErrorText(err, 'Chưa đóng được yêu cầu'));
    }
    setClosing(false);
  };

  return (
    <ZCard aria-label='Nội dung yêu cầu'>
      <ZCardBody className='gap-4 pt-5'>
        <ZButton size='sm' onClick={onBack} className='self-start min-[1181px]:hidden'>
          <Icons.chevronLeft /> Danh sách
        </ZButton>
        {hasFailed(query) && <LoadError title='Không mở được yêu cầu' query={query} />}
        {!ticket && !hasFailed(query) && <Skeleton className='h-64 w-full rounded-xl' />}
        {ticket && (
          <>
            <div className='flex flex-wrap items-start justify-between gap-3'>
              <TicketHead ticket={ticket} tenantName={tenantName(ticket.tenantCode)} />
              {canAnswer && (
                <ZButton size='sm' onClick={() => setClosing(true)}>
                  <Icons.check /> Đóng yêu cầu
                </ZButton>
              )}
            </div>
            <TicketMessages messages={ticket.messages} />
            {canAnswer && <ReplyForm ticketId={ticketId} />}
            {isClosed && (
              <ZNote>Yêu cầu đã đóng. Thành viên cần tạo yêu cầu mới nếu còn vướng.</ZNote>
            )}
          </>
        )}
      </ZCardBody>
      <ZConfirm
        open={closing}
        onOpenChange={setClosing}
        title='Đóng yêu cầu này?'
        description='Sau khi đóng, cả hai bên không nhắn thêm được và không mở lại được.'
        confirmLabel='Đóng yêu cầu'
        pending={close.isPending}
        onConfirm={() => void confirmClose()}
      />
    </ZCard>
  );
}
