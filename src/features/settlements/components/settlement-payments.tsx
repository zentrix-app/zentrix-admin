'use client';

import * as React from 'react';
import { toast } from 'sonner';
import { ZButton, zText } from '@/components/zentrix/primitives';
import { ZConfirm } from '@/components/zentrix/z-confirm';
import { TxHashLink, type ExplorerChain } from '@/features/payout/components/tx-hash-link';
import { formatDecimal } from '@/lib/decimal';
import { formatReportDay } from '@/lib/report-day';
import { cn } from '@/lib/utils';
import { useVoidSettlementPayment } from '../api/queries';
import { SettlementStatus, type SettlementDto, type SettlementPaymentDto } from '../api/types';
import { MONEY_UNIT } from '../constants';
import { settlementErrorText } from '../lib/error-text';

interface SettlementPaymentsProps {
  settlement: SettlementDto;
  // Super admins only, like every settlement change
  canManage: boolean;
  // Where the links of chain payments lead; the payment itself does not name its chain
  explorer?: ExplorerChain;
}

// Money the broker sent; a mistyped payment can be voided until the settlement is released, one from the chain never
export function SettlementPayments(props: SettlementPaymentsProps) {
  const { settlement: s, canManage, explorer } = props;
  const [asked, setAsked] = React.useState<SettlementPaymentDto | null>(null);
  const voidPayment = useVoidSettlementPayment();
  const canVoid = canManage && s.status === SettlementStatus.OPEN;

  const confirmVoid = async (payment: SettlementPaymentDto) => {
    try {
      await voidPayment.mutateAsync({ id: s.id, paymentId: payment.id });
      toast.success(`Đã huỷ khoản ${payment.reference}`);
    } catch (err) {
      toast.error(settlementErrorText(err, 'Chưa huỷ được khoản này'));
    }
    setAsked(null);
  };

  return (
    <section aria-label='Khoản sàn đã trả'>
      <h3 className='m-0 mb-1.5 text-[13px] font-semibold'>Khoản sàn đã trả</h3>
      {s.payments.length === 0 && (
        <p className='text-z-muted m-0 text-[12px]'>Chưa ghi khoản nào.</p>
      )}
      <ul className='m-0 flex list-none flex-col p-0'>
        {s.payments.map((p) => (
          <li
            key={p.id}
            className='border-z-line-soft flex items-baseline justify-between gap-3 border-t py-2 text-[12px] first:border-t-0'
          >
            <span className='min-w-0'>
              {p.txHash ? (
                <TxHashLink hash={p.txHash} chain={explorer} copyable />
              ) : (
                <span className={cn(zText.mono, 'block text-[12px] break-all')}>{p.reference}</span>
              )}
              <span className='text-z-muted block text-[11px] break-words'>
                {[formatReportDay(p.paidAt), p.txHash && 'tự đọc từ blockchain', p.note]
                  .filter(Boolean)
                  .join(' · ')}
              </span>
            </span>
            <span className='flex shrink-0 items-baseline gap-2.5'>
              <span className='num font-semibold'>{formatDecimal(p.amountUsd)}</span>
              {canVoid && !p.txHash && (
                <ZButton
                  size='sm'
                  aria-label={`Huỷ khoản ${p.reference}`}
                  onClick={() => setAsked(p)}
                >
                  Huỷ
                </ZButton>
              )}
            </span>
          </li>
        ))}
      </ul>
      {asked && (
        <ZConfirm
          open
          onOpenChange={(open) => !open && setAsked(null)}
          title={`Huỷ khoản ${asked.reference}?`}
          description={`Chỉ huỷ khi ghi nhầm. ${formatDecimal(asked.amountUsd)} ${MONEY_UNIT} không còn tính là sàn đã trả cho kỳ này.`}
          confirmLabel='Huỷ khoản này'
          pending={voidPayment.isPending}
          onConfirm={() => void confirmVoid(asked)}
        />
      )}
    </section>
  );
}
