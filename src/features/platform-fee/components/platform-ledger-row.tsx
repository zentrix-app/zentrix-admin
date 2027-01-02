import Link from 'next/link';
import { ZPill, ZTd, zText, zTouchText } from '@/components/zentrix/primitives';
import { ADMIN_ROUTES } from '@/config/admin-nav-config';
import { TxHashLink, type ExplorerChain } from '@/features/payout/components/tx-hash-link';
import { SETTLEMENT_PARAM } from '@/features/settlements/constants';
import { tradesHref } from '@/features/trades/constants';
import { formatDecimal } from '@/lib/decimal';
import { formatReportTime } from '@/lib/report-day';
import { cn } from '@/lib/utils';
import type { PlatformLedgerDto } from '../api/types';
import { ledgerTypeMeta } from '../constants';

const LINK_CLASS = cn(zText.link, zTouchText);

interface PlatformLedgerRowProps {
  entry: PlatformLedgerDto;
  // Absent for a transfer, which takes money of every broker
  tenantName?: string;
  explorer?: ExplorerChain;
}

// What caused the change: a settlement, a recalled trade or a transaction on the chain
function Reference({ entry: e, explorer }: PlatformLedgerRowProps) {
  if (e.txHash) return <TxHashLink hash={e.txHash} chain={explorer} />;
  if (e.ticket) {
    return (
      <Link
        href={tradesHref(e.ticket)}
        className={cn(LINK_CLASS, 'font-mono break-all min-[760px]:whitespace-nowrap')}
      >
        {e.ticket}
      </Link>
    );
  }
  if (!e.settlementId) return '—';
  const query = new URLSearchParams({ [SETTLEMENT_PARAM]: e.settlementId });
  return (
    <Link href={`${ADMIN_ROUTES.settlements}?${query}`} className={LINK_CLASS}>
      Xem kỳ
    </Link>
  );
}

export function PlatformLedgerRow(props: PlatformLedgerRowProps) {
  const { entry: e, tenantName } = props;
  const meta = ledgerTypeMeta(e.type);
  return (
    <tr>
      <ZTd slot='title'>
        <ZPill tone={meta.tone}>{meta.label}</ZPill>
      </ZTd>
      <ZTd slot='start' className='text-z-muted text-[12px]'>
        {formatReportTime(e.createdAt)}
      </ZTd>
      <ZTd
        slot={tenantName ? 'full' : 'hidden'}
        className='break-words whitespace-normal min-[760px]:min-w-[130px]'
      >
        {tenantName ?? '—'}
      </ZTd>
      <ZTd slot='full' label='Tham chiếu' className='text-[12px] whitespace-normal'>
        <Reference {...props} />
      </ZTd>
      <ZTd slot='value' align='right' className='font-bold'>
        {formatDecimal(e.amountUsd, true)}
      </ZTd>
      <ZTd slot='end' label='Còn' align='right'>
        {formatDecimal(e.balanceAfter)}
      </ZTd>
    </tr>
  );
}
