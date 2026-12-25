'use client';

import { ZKv } from '@/components/zentrix/primitives';
import { LOG_RETENTION_DAYS } from '@/features/emails/constants';
import { useInvoiceEmail } from '../api/queries';
import { EmailDelivery, type InvoiceDto } from '../api/types';

const DELIVERY_TEXT: Record<EmailDelivery, { label: string; className?: string }> = {
  [EmailDelivery.SENT]: { label: 'Đã gửi' },
  [EmailDelivery.PENDING]: { label: 'Đang gửi…' },
  [EmailDelivery.FAILED]: { label: 'Gửi lỗi', className: 'text-z-down-text font-semibold' },
  // Never "not sent": an old email has simply left the history
  [EmailDelivery.NOT_FOUND]: {
    label: `Không thấy trong lịch sử ${LOG_RETENTION_DAYS} ngày`,
    className: 'text-z-warn-text'
  }
};

interface InvoiceEmailRowProps {
  invoice: InvoiceDto;
  billingEmail: string;
}

function Status({ invoice, billingEmail }: InvoiceEmailRowProps) {
  const { data, error } = useInvoiceEmail(invoice, billingEmail);
  if (error) return <>Không đọc được lịch sử email</>;
  if (!data) return <>Đang kiểm tra…</>;
  const text = DELIVERY_TEXT[data];
  return <span className={text.className}>{text.label}</span>;
}

// Whether the broker got this invoice by email, read from the email history
export function InvoiceEmailRow({ invoice, billingEmail }: InvoiceEmailRowProps) {
  return (
    <ZKv
      label='Email cho sàn'
      value={
        <span className='block text-right'>
          {billingEmail ? (
            <Status invoice={invoice} billingEmail={billingEmail} />
          ) : (
            <span className='text-z-warn-text'>Sàn chưa có email nhận hoá đơn</span>
          )}
          {billingEmail && (
            <span className='text-z-muted block text-[11px] break-all'>{billingEmail}</span>
          )}
        </span>
      }
    />
  );
}
