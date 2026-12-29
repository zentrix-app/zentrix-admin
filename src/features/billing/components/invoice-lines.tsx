import { Icons } from '@/components/icons';
import { zText } from '@/components/zentrix/primitives';
import { formatAmount, formatPercent } from '@/lib/format-number';
import { formatReportDay } from '@/lib/report-day';
import { InvoiceLineKind, type InvoiceDto, type InvoiceLineDto } from '../api/types';
import { LINE_KIND_LABEL, MONEY_UNIT, PAYMENT_METHOD_META } from '../constants';

const sectionTitle = 'text-z-muted mb-2 text-[12px] font-semibold';

// "12 × 1,290.00" or "2% × 13,870.00 hoa hồng"
function lineDetail(line: InvoiceLineDto): string {
  if (line.kind === InvoiceLineKind.REVENUE_SHARE) {
    return `${formatPercent(line.ratePct)} × ${formatAmount(line.baseUsd)} hoa hồng, đã trừ thu hồi`;
  }
  if (line.quantity && line.unitAmountUsd !== undefined) {
    return `${line.quantity} × ${formatAmount(line.unitAmountUsd)} / tháng`;
  }
  return LINE_KIND_LABEL[line.kind];
}

export function InvoiceLines({ invoice }: { invoice: InvoiceDto }) {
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
            <span className={'num shrink-0'}>{formatAmount(line.amountUsd)}</span>
          </li>
        ))}
        <li className='border-z-line bg-z-sunken flex justify-between border-t px-3.5 py-2.5 font-semibold'>
          <span>Tổng cộng</span>
          <span className='num'>
            {formatAmount(invoice.totalUsd)} <span className={zText.unit}>{MONEY_UNIT}</span>
          </span>
        </li>
      </ul>
    </section>
  );
}

export function PaymentHistory({ invoice }: { invoice: InvoiceDto }) {
  return (
    <section aria-label='Tiền đã nhận'>
      <h3 className={sectionTitle}>Tiền đã nhận</h3>
      {invoice.payments.length ? (
        <ol className='flex flex-col gap-2'>
          {invoice.payments.map((p) => {
            const method = PAYMENT_METHOD_META[p.method];
            const Icon = Icons[method.icon];
            return (
              <li
                key={p.id}
                className='border-z-line-soft flex items-start gap-3 rounded-xl border px-3.5 py-2.5'
              >
                <Icon className='text-z-muted mt-0.5 size-4 shrink-0' aria-hidden='true' />
                <span className='min-w-0 flex-1'>
                  <span className='num block font-semibold'>{formatAmount(p.amountUsd)}</span>
                  <span className='text-z-muted block text-[11px]'>
                    {formatReportDay(p.paidAt)} · {method.label} ·{' '}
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
          Chưa ghi nhận khoản thanh toán nào.
        </p>
      )}
    </section>
  );
}
