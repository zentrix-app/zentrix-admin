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
import { Capability } from '@/features/team/capabilities';
import { useCurrentAdmin } from '@/features/team/hooks/use-current-admin';
import type { TenantDto } from '@/features/tenants/api/types';
import { useRetained } from '@/features/usage/hooks/use-retained';
import { formatAmount } from '@/lib/format-number';
import { formatLastDay, formatReportDay } from '@/lib/report-day';
import { InvoiceStatus, type InvoiceDto } from '../api/types';
import { EMPTY_CELL, INVOICE_STATUS_META, MONEY_UNIT } from '../constants';
import { availableActions, INVOICE_ACTION_META, type InvoiceAction } from '../invoice-actions';
import { InvoiceEmailRow } from './invoice-email-row';
import { InvoiceLines, PaymentHistory } from './invoice-lines';
import { ShareCheckNotice } from './share-check-notice';

interface InvoiceSheetProps {
  invoice: InvoiceDto | null;
  tenantByCode: Map<string, TenantDto>;
  onClose: () => void;
  onAction?: (action: InvoiceAction, invoice: InvoiceDto) => void;
}

const UNBILLED = new Set([InvoiceStatus.DRAFT, InvoiceStatus.VOID]);

const dayOrEmpty = (at?: string): string => (at ? formatReportDay(at) : EMPTY_CELL);

function Summary({ invoice, tenant }: { invoice: InvoiceDto; tenant?: TenantDto }) {
  const { can } = useCurrentAdmin();
  const outstanding = UNBILLED.has(invoice.status) ? 0 : invoice.outstandingUsd;
  return (
    <div className='text-[13px]'>
      <ZKv
        label='Kỳ'
        value={`${formatReportDay(invoice.periodStart)} – ${formatLastDay(invoice.periodEnd)}`}
      />
      <ZKv label='Phát hành' value={dayOrEmpty(invoice.issuedAt)} />
      {invoice.issuedAt && tenant && can(Capability.MANAGE_EMAILS) && (
        <InvoiceEmailRow invoice={invoice} billingEmail={tenant.billingEmail} />
      )}
      <ZKv label='Hạn thanh toán' value={dayOrEmpty(invoice.dueAt)} />
      <ZKv label='Đã thu' value={`${formatAmount(invoice.paidUsd)} ${MONEY_UNIT}`} />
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

export function InvoiceSheet(props: InvoiceSheetProps) {
  const { invoice: current, tenantByCode, onClose, onAction } = props;
  const invoice = useRetained(current);
  const actions = invoice && onAction ? availableActions(invoice) : [];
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
            <Summary invoice={invoice} tenant={tenant} />
            {invoice.note && (
              <ZNote>
                <Icons.info className='text-z-muted mt-0.5 size-4 shrink-0' aria-hidden='true' />
                {invoice.note}
              </ZNote>
            )}
            <ShareCheckNotice invoiceId={invoice.id} />
            <InvoiceLines invoice={invoice} />
            <PaymentHistory invoice={invoice} />
            {actions.length > 0 && (
              <div className='border-z-line-soft mt-auto flex flex-wrap gap-2 border-t pt-4'>
                {actions.map((action) => {
                  const meta = INVOICE_ACTION_META[action];
                  const Icon = Icons[meta.icon];
                  return (
                    <ZButton key={action} size='sm' onClick={() => onAction?.(action, invoice)}>
                      <Icon className='size-4' /> {meta.label}
                    </ZButton>
                  );
                })}
              </div>
            )}
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
