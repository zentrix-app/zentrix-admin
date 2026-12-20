'use client';

import { Icons } from '@/components/icons';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle
} from '@/components/ui/sheet';
import { ZButton, ZKv, ZNote, ZPill, ZTenantMark } from '@/components/zentrix/primitives';
import type { TenantDto } from '@/features/tenants/api/types';
import { useRetained } from '@/features/usage/hooks/use-retained';
import { formatAmount } from '@/lib/format-number';
import { InvoiceDto, InvoiceStatus } from '../api/types';
import { INVOICE_STATUS_META, MONEY_UNIT } from '../constants';
import { INVOICE_ACTION_META, INVOICE_ACTIONS, canRun, runInvoiceAction } from '../invoice-actions';
import { amountPaid, formatDate, invoiceTotal, round2 } from '../utils';
import { InvoiceLines, PaymentHistory } from './invoice-lines';

interface InvoiceSheetProps {
  invoice: InvoiceDto | null;
  tenantByCode: Map<string, TenantDto>;
  onClose: () => void;
}

const UNBILLED = new Set([InvoiceStatus.DRAFT, InvoiceStatus.VOID]);

function Summary({ invoice }: { invoice: InvoiceDto }) {
  const paid = amountPaid(invoice);
  const outstanding = UNBILLED.has(invoice.status) ? 0 : round2(invoiceTotal(invoice) - paid);
  return (
    <div className='text-[13px]'>
      <ZKv
        label='Kỳ'
        value={`${formatDate(invoice.periodStart)} – ${formatDate(invoice.periodEnd)}`}
      />
      <ZKv
        label={invoice.status === InvoiceStatus.DRAFT ? 'Dự kiến phát hành' : 'Phát hành'}
        value={formatDate(invoice.issuedAt)}
      />
      <ZKv label='Hạn thanh toán' value={formatDate(invoice.dueAt)} />
      <ZKv label='Đã thanh toán' value={`${formatAmount(paid)} ${MONEY_UNIT}`} />
      <ZKv
        label='Còn phải thu'
        value={
          <span className={outstanding > 0 ? 'text-z-down-text font-semibold' : undefined}>
            {formatAmount(outstanding)} {MONEY_UNIT}
          </span>
        }
      />
    </div>
  );
}

export function InvoiceSheet({ invoice: current, tenantByCode, onClose }: InvoiceSheetProps) {
  const invoice = useRetained(current);
  const tenant = invoice ? tenantByCode.get(invoice.tenantCode) : undefined;
  return (
    <Sheet open={!!current} onOpenChange={(open) => !open && onClose()}>
      <SheetContent className='bg-z-surface border-z-line text-z-fg w-full gap-5 overflow-y-auto sm:max-w-lg'>
        {invoice && (
          <>
            <SheetHeader className='flex-row items-center gap-3'>
              <ZTenantMark initial={tenant?.initial ?? '?'} tone={tenant?.markTone} size='md' />
              <div className='min-w-0'>
                <SheetTitle className='text-z-fg flex flex-wrap items-center gap-2 font-mono text-[16px]'>
                  {invoice.number}
                  <ZPill tone={INVOICE_STATUS_META[invoice.status].tone} dot className='font-sans'>
                    {INVOICE_STATUS_META[invoice.status].label}
                  </ZPill>
                </SheetTitle>
                <SheetDescription className='text-z-muted text-[12px]'>
                  {tenant?.name ?? invoice.tenantCode}
                </SheetDescription>
              </div>
            </SheetHeader>
            <Summary invoice={invoice} />
            {invoice.note && (
              <ZNote>
                <Icons.info className='text-z-muted mt-0.5 size-4 shrink-0' aria-hidden='true' />
                {invoice.note}
              </ZNote>
            )}
            <InvoiceLines invoice={invoice} />
            <PaymentHistory invoice={invoice} />
            <div className='border-z-line-soft mt-auto flex flex-wrap gap-2 border-t pt-4'>
              {INVOICE_ACTIONS.map((action) => {
                const meta = INVOICE_ACTION_META[action];
                const Icon = Icons[meta.icon];
                return (
                  <ZButton
                    key={action}
                    size='sm'
                    disabled={!canRun(action, invoice)}
                    onClick={() => runInvoiceAction(action, invoice)}
                  >
                    <Icon className='size-4' /> {meta.label}
                  </ZButton>
                );
              })}
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
