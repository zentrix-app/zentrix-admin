'use client';

import * as React from 'react';
import Link from 'next/link';
import { toast } from 'sonner';
import { Icons } from '@/components/icons';
import { Skeleton } from '@/components/ui/skeleton';
import { ZDetailClose } from '@/components/zentrix/detail-pane';
import { LoadError } from '@/components/zentrix/load-error';
import { ZButton, ZCard, ZCardBody, ZNote, ZPill, zText } from '@/components/zentrix/primitives';
import { ZConfirm } from '@/components/zentrix/z-confirm';
import { ADMIN_ROUTES } from '@/config/admin-nav-config';
import { QUERY_PARAM } from '@/features/members/constants';
import { Capability } from '@/features/team/capabilities';
import { useCurrentAdmin } from '@/features/team/hooks/use-current-admin';
import { hasFailed } from '@/lib/query-group';
import { useCloseTicket, useTicket } from '../api/queries';
import { TicketStatus, type TicketDetailDto } from '../api/types';
import { categoryLabel, supportErrorText, TICKET_STATUS_META } from '../constants';
import { ReplyForm } from './reply-form';
import { TicketMessages } from './ticket-messages';

function TicketHead({ ticket, tenantName }: { ticket: TicketDetailDto; tenantName?: string }) {
  const status = TICKET_STATUS_META[ticket.status];
  const memberHref = `${ADMIN_ROUTES.members}?${QUERY_PARAM}=${encodeURIComponent(ticket.memberName)}`;
  return (
    <div className='min-w-0 flex-1'>
      <h2 className='m-0 text-[15px] font-semibold break-words'>{ticket.subject}</h2>
      <div className='text-z-muted mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[12px]'>
        <ZPill tone={status.tone} dot>
          {status.label}
        </ZPill>
        <Link href={memberHref} className={zText.link}>
          {ticket.memberName}
        </Link>
        <span>
          {tenantName && `${tenantName} · `}
          {categoryLabel(ticket.category)}
        </span>
        {ticket.reference && (
          <span>
            Mã liên quan: <span className='font-mono break-all'>{ticket.reference}</span>
          </span>
        )}
      </div>
    </div>
  );
}

interface TicketConversationProps {
  ticketId: string;
  // Absent when one tenant is in scope
  tenantName?: (code: string) => string;
  onClose: () => void;
}

export function TicketConversation({ ticketId, tenantName, onClose }: TicketConversationProps) {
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
        <ZButton size='sm' onClick={onClose} className='self-start min-[1181px]:hidden'>
          <Icons.chevronLeft /> Danh sách
        </ZButton>
        {!ticket && (
          <span className='self-end'>
            <ZDetailClose onClose={onClose} />
          </span>
        )}
        {hasFailed(query) && <LoadError title='Không mở được yêu cầu' query={query} />}
        {!ticket && !hasFailed(query) && <Skeleton className='h-64 w-full rounded-xl' />}
        {ticket && (
          <>
            <div className='flex flex-wrap items-start justify-between gap-3'>
              <TicketHead ticket={ticket} tenantName={tenantName?.(ticket.tenantCode)} />
              <span className='flex items-center gap-2'>
                {canAnswer && (
                  <ZButton size='sm' onClick={() => setClosing(true)}>
                    <Icons.check /> Đóng yêu cầu
                  </ZButton>
                )}
                <ZDetailClose onClose={onClose} />
              </span>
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
