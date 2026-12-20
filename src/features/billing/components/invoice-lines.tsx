import { Icons } from '@/components/icons';
import { ZPill, zText } from '@/components/zentrix/primitives';
import { formatAmount, formatPercent, formatSigned } from '@/lib/format-number';
import { cn } from '@/lib/utils';
import { InvoiceDto, InvoiceLineDto, InvoiceLineKind } from '../api/types';
import {
  LINE_KIND_LABEL,
  MONEY_UNIT,
  PAYMENT_METHOD_META,
  PAYMENT_OUTCOME_META
} from '../constants';
import { formatDate, invoiceTotal } from '../utils';

const sectionTitle = 'text-z-muted mb-2 text-[12px] font-semibold';

// "12 × 1,290.00" or "2% × 13,870.00 hoa hồng xử lý"
function lineDetail(line: InvoiceLineDto): string {
  if (line.kind === InvoiceLineKind.REVENUE_SHARE) {
    return `${formatPercent(line.ratePct)} × ${formatAmount(line.baseUsd)} hoa hồng đã xử lý`;
  }
  if (line.quantity && line.unitAmountUsd !== undefined) {
    return `${line.quantity} × ${formatAmount(line.unitAmountUsd)} / tháng`;
  }
  return LINE_KIND_LABEL[line.kind];
}

export function InvoiceLines({ invoice }: { invoice: InvoiceDto }) {
  const total = invoiceTotal(invoice);
  return (
    <section aria-label='Chi tiết hoá đơn'>
      <h3 className={sectionTitle}>Chi tiết</h3>
      <ul className='border-z-line-soft overflow-hidden rounded-xl border'>
        {invoice.lines.map((line, idx) => (
          <li
            key={`${line.kind}-${idx}`}
            className='border-z-line-soft flex items-start justify-between gap-3 border-t px-3.5 py-2.5 first:border-t-0'
          >
            <span className='min-w-0'>
              <span className='block font-semibold'>{line.description}</span>
              <span className='text-z-muted text-[11px]'>{lineDetail(line)}</span>
            </span>
            <span className={cn('num shrink-0', line.amountUsd < 0 && 'text-z-up-text')}>
              {line.kind === InvoiceLineKind.ADJUSTMENT
                ? formatSigned(line.amountUsd)
                : formatAmount(line.amountUsd)}
            </span>
          </li>
        ))}
        <li className='border-z-line bg-z-sunken flex justify-between border-t px-3.5 py-2.5 font-semibold'>
          <span>Tổng cộng</span>
          <span className='num'>
            {formatAmount(total)} <span className={zText.unit}>{MONEY_UNIT}</span>
          </span>
        </li>
      </ul>
    </section>
  );
}

export function PaymentHistory({ invoice }: { invoice: InvoiceDto }) {
  return (
    <section aria-label='Lịch sử thanh toán'>
      <h3 className={sectionTitle}>Lịch sử thanh toán</h3>
      {invoice.payments.length ? (
        <ol className='flex flex-col gap-2'>
          {invoice.payments.map((p) => {
            const outcome = PAYMENT_OUTCOME_META[p.outcome];
            const method = PAYMENT_METHOD_META[p.method];
            const Icon = Icons[method.icon];
            return (
              <li
                key={p.id}
                className='border-z-line-soft flex items-start gap-3 rounded-xl border px-3.5 py-2.5'
              >
                <Icon className='text-z-muted mt-0.5 size-4 shrink-0' aria-hidden='true' />
                <span className='min-w-0 flex-1'>
                  <span className='flex flex-wrap items-center gap-2'>
                    <span className='num font-semibold'>{formatAmount(p.amountUsd)}</span>
                    <ZPill tone={outcome.tone} className='h-5 text-[11px]'>
                      {outcome.label}
                    </ZPill>
                  </span>
                  <span className='text-z-muted block text-[11px]'>
                    {formatDate(p.at)} · {method.label} ·{' '}
                    <span className={zText.mono}>{p.reference}</span>
                    {p.note ? ` · ${p.note}` : ''}
                  </span>
                </span>
              </li>
            );
          })}
        </ol>
      ) : (
        <p className='text-z-muted border-z-line-soft rounded-xl border border-dashed px-3.5 py-4 text-center text-[12px]'>
          Chưa có giao dịch nào cho hoá đơn này.
        </p>
      )}
    </section>
  );
}
