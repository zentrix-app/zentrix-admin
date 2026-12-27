'use client';

import * as React from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import { LoadError } from '@/components/zentrix/load-error';
import { ZCard, ZCardBody, ZTabs } from '@/components/zentrix/primitives';
import { ZFilterSelect } from '@/components/zentrix/z-filter-select';
import { ZPager } from '@/components/zentrix/z-pager';
import { hasFailed } from '@/lib/query-group';
import { timeAgo } from '@/lib/relative-time';
import { cn } from '@/lib/utils';
import { useTickets } from '../api/queries';
import { TicketStatus, type TicketCategory, type TicketDto } from '../api/types';
import {
  CATEGORY_OPTIONS,
  categoryLabel,
  EMPTY_CATEGORY_COPY,
  EMPTY_COPY,
  TICKET_STATUS_META
} from '../constants';

const TABS = Object.values(TicketStatus).map((status) => ({
  value: status,
  label: TICKET_STATUS_META[status].label
}));

interface TicketRowProps {
  ticket: TicketDto;
  // Absent when one tenant is in scope
  tenantName?: string;
  active: boolean;
  onOpen: () => void;
}

function TicketRow({ ticket, tenantName, active, onOpen }: TicketRowProps) {
  return (
    <li className='border-z-line-soft border-b last:border-b-0'>
      <button
        type='button'
        onClick={onOpen}
        aria-current={active || undefined}
        className={cn(
          'focus-visible:outline-z-primary flex w-full cursor-pointer flex-col gap-1 px-6 py-3.5 text-left focus-visible:outline-2 focus-visible:-outline-offset-2 max-[760px]:px-4',
          active ? 'bg-z-primary-softer' : 'hover:bg-z-hover'
        )}
      >
        <span className='flex w-full items-baseline justify-between gap-3'>
          <span className='min-w-0 truncate text-[13px] font-semibold'>{ticket.subject}</span>
          <span className='text-z-muted shrink-0 text-[11px]'>{timeAgo(ticket.updatedAt)}</span>
        </span>
        <span className='text-z-muted w-full truncate text-[12px]'>
          {ticket.memberName} · {tenantName && `${tenantName} · `}
          {categoryLabel(ticket.category)}
        </span>
      </button>
    </li>
  );
}

interface TicketListProps {
  tenantId?: string;
  ready: boolean;
  tenantName?: (code: string) => string;
  activeId?: string;
  onOpen: (id: string) => void;
}

export function TicketList({ tenantId, ready, tenantName, activeId, onOpen }: TicketListProps) {
  const [status, setStatus] = React.useState(TicketStatus.OPEN);
  const [category, setCategory] = React.useState<TicketCategory>();
  const [page, setPage] = React.useState(1);
  const tickets = useTickets({ status, category, tenantId }, page, ready);
  const { data } = tickets;

  return (
    <ZCard aria-label='Danh sách yêu cầu' className='overflow-hidden'>
      <ZTabs
        ariaLabel='Lọc trạng thái'
        items={TABS}
        value={status}
        onChange={(next) => {
          setStatus(next);
          setPage(1);
        }}
        className='px-4'
      />
      <div className='border-z-line-soft border-b px-6 py-3 max-[760px]:px-4'>
        <ZFilterSelect
          ariaLabel='Lọc theo chủ đề'
          anyLabel='Mọi chủ đề'
          value={category}
          onValueChange={(next) => {
            setCategory(next);
            setPage(1);
          }}
          options={CATEGORY_OPTIONS}
          className='w-[200px] max-[760px]:w-full'
        />
      </div>
      {hasFailed(tickets) && (
        <ZCardBody>
          <LoadError title='Không tải được danh sách yêu cầu' query={tickets} />
        </ZCardBody>
      )}
      {!data && !hasFailed(tickets) && <Skeleton className='m-6 h-48 rounded-xl' />}
      {data && (
        <>
          {data.items.length ? (
            <ul className='m-0 list-none p-0'>
              {data.items.map((ticket) => (
                <TicketRow
                  key={ticket.id}
                  ticket={ticket}
                  tenantName={tenantName?.(ticket.tenantCode)}
                  active={ticket.id === activeId}
                  onOpen={() => onOpen(ticket.id)}
                />
              ))}
            </ul>
          ) : (
            <p className='text-z-muted m-0 px-6 py-10 text-center text-[13px]'>
              {category ? EMPTY_CATEGORY_COPY : EMPTY_COPY[status]}
            </p>
          )}
          <ZPager
            page={data.page}
            totalPages={data.totalPages}
            total={data.total}
            noun='yêu cầu'
            disabled={tickets.isPlaceholderData}
            onPageChange={setPage}
          />
        </>
      )}
    </ZCard>
  );
}
