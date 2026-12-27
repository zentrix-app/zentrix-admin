'use client';

import { Icons } from '@/components/icons';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu';
import { ZPill, ZTd, ZTenantMark, zCardHit, zText } from '@/components/zentrix/primitives';
import type { TenantDto } from '@/features/tenants/api/types';
import { formatAmount } from '@/lib/format-number';
import { formatLastDay, formatReportDay, reportDay } from '@/lib/report-day';
import { cn } from '@/lib/utils';
import { InvoiceLineKind, InvoiceStatus, type InvoiceDto } from '../api/types';
import { EMPTY_CELL, INVOICE_STATUS_META } from '../constants';
import { availableActions, INVOICE_ACTION_META, type InvoiceAction } from '../invoice-actions';
import { daysBetween, linesTotal } from '../utils';

// dd/MM of a dd/MM/yyyy label
const DAY_MONTH_LENGTH = 5;

interface InvoiceRowProps {
  invoice: InvoiceDto;
  tenant?: TenantDto;
  showTenant: boolean;
  asOf: string;
  onOpen: (invoice: InvoiceDto) => void;
  // Absent for admins who may only read
  onAction?: (action: InvoiceAction, invoice: InvoiceDto) => void;
}

function InvoiceActionsMenu({
  invoice,
  onOpen,
  onAction
}: Omit<InvoiceRowProps, 'tenant' | 'showTenant' | 'asOf'>) {
  const actions = onAction ? availableActions(invoice) : [];
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type='button'
          aria-label={`Thao tác cho ${invoice.number}`}
          className='text-z-muted hover:bg-z-hover hover:text-z-fg inline-flex size-8 cursor-pointer items-center justify-center rounded-[10px]'
        >
          <Icons.moreHorizontal className='size-4' />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align='end' className='min-w-52'>
        <DropdownMenuItem onSelect={() => onOpen(invoice)}>
          <Icons.page className='size-4' /> Xem
        </DropdownMenuItem>
        {actions.length > 0 && <DropdownMenuSeparator />}
        {actions.map((action) => {
          const meta = INVOICE_ACTION_META[action];
          const Icon = Icons[meta.icon];
          return (
            <DropdownMenuItem key={action} onSelect={() => onAction?.(action, invoice)}>
              <Icon className='size-4' /> {meta.label}
            </DropdownMenuItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function DueCell({ invoice, asOf }: { invoice: InvoiceDto; asOf: string }) {
  if (!invoice.dueAt) return <span className='text-z-muted'>{EMPTY_CELL}</span>;
  const late = daysBetween(reportDay(invoice.dueAt), asOf);
  const overdue = invoice.status === InvoiceStatus.OVERDUE && late > 0;
  return (
    <>
      <span className='block'>{formatReportDay(invoice.dueAt)}</span>
      {overdue && <span className='text-z-down-text text-[11px]'>Trễ {late} ngày</span>}
    </>
  );
}

export function InvoiceRow(props: InvoiceRowProps) {
  const { invoice, tenant, showTenant, asOf, onOpen, onAction } = props;
  const status = INVOICE_STATUS_META[invoice.status];
  const voided = invoice.status === InvoiceStatus.VOID;
  const plan = linesTotal(invoice, InvoiceLineKind.PLAN_FEE);
  const share = linesTotal(invoice, InvoiceLineKind.REVENUE_SHARE);

  return (
    <tr>
      <ZTd slot='title'>
        {/* On phones the whole card opens the invoice, which has every action of the menu */}
        <button
          type='button'
          onClick={() => onOpen(invoice)}
          className={cn(zText.mono, zText.link, 'cursor-pointer', zCardHit)}
        >
          {invoice.number}
        </button>
      </ZTd>
      {showTenant && (
        <ZTd slot='start'>
          <span className='flex items-center gap-2'>
            <ZTenantMark initial={tenant?.initial ?? '?'} tone={tenant?.markTone} />
            <span className='max-w-[180px] truncate'>{tenant?.name ?? invoice.tenantCode}</span>
          </span>
        </ZTd>
      )}
      <ZTd slot='start' className='text-z-text2 max-[760px]:order-1 max-[760px]:text-[12px]'>
        {formatReportDay(invoice.periodStart).slice(0, DAY_MONTH_LENGTH)} –{' '}
        {formatLastDay(invoice.periodEnd)}
      </ZTd>
      <ZTd slot='value' align='right'>
        <span className={cn('block font-semibold', voided && 'text-z-muted line-through')}>
          {formatAmount(invoice.totalUsd)}
        </span>
        <span className='text-z-muted text-[11px] max-[760px]:hidden'>
          Gói {formatAmount(plan)} · Chia sẻ {formatAmount(share)}
        </span>
      </ZTd>
      <ZTd slot='end'>
        <ZPill tone={status.tone} dot>
          {status.label}
        </ZPill>
      </ZTd>
      <ZTd slot='end' className='max-[760px]:order-1 max-[760px]:text-[12px]'>
        <DueCell invoice={invoice} asOf={asOf} />
      </ZTd>
      <ZTd slot='hidden' align='right'>
        <InvoiceActionsMenu invoice={invoice} onOpen={onOpen} onAction={onAction} />
      </ZTd>
    </tr>
  );
}
