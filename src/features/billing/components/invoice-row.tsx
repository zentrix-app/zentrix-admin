'use client';

import { Icons } from '@/components/icons';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu';
import { ZPill, ZTd, ZTenantMark, zText } from '@/components/zentrix/primitives';
import type { TenantDto } from '@/features/tenants/api/types';
import { formatAmount } from '@/lib/format-number';
import { cn } from '@/lib/utils';
import { InvoiceDto, InvoiceLineKind, InvoiceStatus } from '../api/types';
import { INVOICE_STATUS_META } from '../constants';
import { INVOICE_ACTION_META, INVOICE_ACTIONS, canRun, runInvoiceAction } from '../invoice-actions';
import { daysBetween, formatDate, formatDayMonth, invoiceTotal, linesTotal } from '../utils';

interface InvoiceRowProps {
  invoice: InvoiceDto;
  tenant?: TenantDto;
  asOf: string;
  onOpen: (invoice: InvoiceDto) => void;
}

export function InvoiceActionsMenu({ invoice, onOpen }: Omit<InvoiceRowProps, 'tenant' | 'asOf'>) {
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
        <DropdownMenuSeparator />
        {INVOICE_ACTIONS.map((action) => {
          const meta = INVOICE_ACTION_META[action];
          const Icon = Icons[meta.icon];
          return (
            <DropdownMenuItem
              key={action}
              disabled={!canRun(action, invoice)}
              onSelect={() => runInvoiceAction(action, invoice)}
            >
              <Icon className='size-4' /> {meta.label}
            </DropdownMenuItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function DueCell({ invoice, asOf }: { invoice: InvoiceDto; asOf: string }) {
  const late = daysBetween(invoice.dueAt, asOf);
  const overdue = invoice.status === InvoiceStatus.OVERDUE && late > 0;
  return (
    <>
      <span className='block'>{formatDate(invoice.dueAt)}</span>
      {overdue && <span className='text-z-down-text text-[11px]'>Trễ {late} ngày</span>}
    </>
  );
}

export function InvoiceRow({ invoice, tenant, asOf, onOpen }: InvoiceRowProps) {
  const status = INVOICE_STATUS_META[invoice.status];
  const voided = invoice.status === InvoiceStatus.VOID;
  const plan = linesTotal(invoice, InvoiceLineKind.PLAN_FEE);
  const share = linesTotal(invoice, InvoiceLineKind.REVENUE_SHARE);

  return (
    <tr>
      <ZTd>
        <button
          type='button'
          onClick={() => onOpen(invoice)}
          className={cn(zText.mono, zText.link, 'cursor-pointer')}
        >
          {invoice.number}
        </button>
      </ZTd>
      <ZTd>
        <span className='flex items-center gap-2'>
          <ZTenantMark initial={tenant?.initial ?? '?'} tone={tenant?.markTone} />
          <span className='max-w-[180px] truncate'>{tenant?.name ?? invoice.tenantCode}</span>
        </span>
      </ZTd>
      <ZTd className='text-z-text2'>
        {formatDayMonth(invoice.periodStart)} – {formatDate(invoice.periodEnd)}
      </ZTd>
      <ZTd align='right'>
        <span className={cn('block font-semibold', voided && 'text-z-muted line-through')}>
          {formatAmount(invoiceTotal(invoice))}
        </span>
        <span className='text-z-muted text-[11px]'>
          Gói {formatAmount(plan)} · Chia sẻ {formatAmount(share)}
        </span>
      </ZTd>
      <ZTd>
        <ZPill tone={status.tone} dot>
          {status.label}
        </ZPill>
      </ZTd>
      <ZTd>
        <DueCell invoice={invoice} asOf={asOf} />
      </ZTd>
      <ZTd align='right'>
        <InvoiceActionsMenu invoice={invoice} onOpen={onOpen} />
      </ZTd>
    </tr>
  );
}
