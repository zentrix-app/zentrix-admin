import { ZButton, ZPill, ZTd, zText } from '@/components/zentrix/primitives';
import { TxHashLink, type ExplorerChain } from '@/features/payout/components/tx-hash-link';
import { shortAddress } from '@/features/tenants/utils/format';
import { formatDecimal } from '@/lib/decimal';
import { formatReportTime } from '@/lib/report-day';
import { cn } from '@/lib/utils';
import type { PlatformTransferDto } from '../api/types';

interface TransferRowProps {
  transfer: PlatformTransferDto;
  explorer?: ExplorerChain;
  onVoid: (transfer: PlatformTransferDto) => void;
}

export function TransferRow({ transfer: t, explorer, onVoid }: TransferRowProps) {
  const voided = !!t.voidedAt;
  const amount = formatDecimal(t.amountUsd);
  return (
    <tr>
      <ZTd slot='title' className='text-[13px]'>
        {formatReportTime(t.transferredAt)}
        {t.recordedBy && (
          <span className='text-z-muted block text-[11px] break-all whitespace-normal'>
            {t.recordedBy} ghi
          </span>
        )}
      </ZTd>
      <ZTd slot='value' align='right' className='font-bold'>
        <span className={cn(voided && 'text-z-muted font-medium line-through')}>{amount}</span>
      </ZTd>
      <ZTd slot='start' label='Ví nhận'>
        <span title={t.toAddress} className={zText.mono}>
          {shortAddress(t.toAddress)}
        </span>
      </ZTd>
      <ZTd slot='end'>
        <TxHashLink hash={t.txHash} chain={explorer} copyable />
      </ZTd>
      <ZTd
        slot={t.note || voided ? 'full' : 'hidden'}
        className='max-w-[260px] text-[12px] break-words whitespace-normal max-[760px]:max-w-none'
      >
        {t.note}
        {voided && (
          <span className='text-z-muted mt-1 block'>
            <ZPill tone='neu'>Đã huỷ</ZPill> {t.voidedAt && formatReportTime(t.voidedAt)}
            {t.voidReason && `: ${t.voidReason}`}
          </span>
        )}
      </ZTd>
      <ZTd slot={voided ? 'hidden' : 'full'} align='right'>
        {!voided && (
          <ZButton
            size='sm'
            aria-label={`Huỷ lần chuyển ${amount} USD lúc ${formatReportTime(t.transferredAt)}`}
            onClick={() => onVoid(t)}
          >
            Huỷ
          </ZButton>
        )}
      </ZTd>
    </tr>
  );
}
