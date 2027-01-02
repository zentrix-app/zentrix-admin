import { ZButton, ZPill, ZTd, zText } from '@/components/zentrix/primitives';
import { TxHashLink } from '@/features/payout/components/tx-hash-link';
import type { TenantDto } from '@/features/tenants/api/types';
import { TenantCell } from '@/features/tenants/components/shared/tenant-cell';
import { shortAddress } from '@/features/tenants/utils/format';
import { formatDecimal } from '@/lib/decimal';
import { formatReportTime } from '@/lib/report-day';
import { cn } from '@/lib/utils';
import { DepositStatus, type DepositDto } from '../api/types';
import { DEPOSIT_STATUS_META } from '../constants';
import { explorerOf } from '../lib/chain';

export interface DepositActions {
  onAssign: (deposit: DepositDto) => void;
  onIgnore: (deposit: DepositDto) => void;
  onRestore: (deposit: DepositDto) => void;
  // A restore is on its way
  restoringId?: string;
}

interface RowActionsProps {
  deposit: DepositDto;
  actions: DepositActions;
}

function RowActions({ deposit, actions }: RowActionsProps) {
  const from = `khoản ${formatDecimal(deposit.amountUsd)} USDT từ ${shortAddress(deposit.fromAddress)}`;
  if (deposit.status === DepositStatus.UNKNOWN) {
    return (
      <span className='flex justify-end gap-2 min-[760px]:max-[1380px]:flex-col min-[760px]:max-[1380px]:items-end'>
        <ZButton size='sm' aria-label={`Bỏ qua ${from}`} onClick={() => actions.onIgnore(deposit)}>
          Bỏ qua
        </ZButton>
        <ZButton
          size='sm'
          variant='soft'
          aria-label={`Gán cho sàn ${from}`}
          onClick={() => actions.onAssign(deposit)}
        >
          Gán cho sàn
        </ZButton>
      </span>
    );
  }
  if (deposit.status !== DepositStatus.IGNORED) return null;
  return (
    <ZButton
      size='sm'
      aria-label={`Khôi phục ${from}`}
      disabled={actions.restoringId === deposit.id}
      onClick={() => actions.onRestore(deposit)}
    >
      Khôi phục
    </ZButton>
  );
}

interface DepositRowProps {
  deposit: DepositDto;
  tenants: Map<string, TenantDto>;
  // Super admins only
  actions?: DepositActions;
}

export function DepositRow({ deposit: d, tenants, actions }: DepositRowProps) {
  const meta = DEPOSIT_STATUS_META[d.status];
  return (
    <tr>
      <ZTd
        slot='title'
        className='min-[760px]:min-w-[130px] whitespace-normal max-[760px]:font-semibold'
      >
        {d.tenantCode ? (
          <TenantCell code={d.tenantCode} tenant={tenants.get(d.tenantCode)} />
        ) : (
          <span className='text-z-muted text-[12px]'>Chưa thuộc sàn nào</span>
        )}
      </ZTd>
      <ZTd slot='start' label='Ví gửi'>
        <span title={d.fromAddress} className={zText.mono}>
          {shortAddress(d.fromAddress)}
        </span>
      </ZTd>
      <ZTd slot='value' align='right' className='font-bold'>
        {formatDecimal(d.amountUsd)}
      </ZTd>
      <ZTd slot='end' label='Chưa dùng' align='right'>
        {formatDecimal(d.remainingUsd)}
      </ZTd>
      <ZTd slot='start' className='text-z-muted text-[12px] whitespace-normal'>
        {formatReportTime(d.receivedAt)}
      </ZTd>
      <ZTd slot='end'>
        <TxHashLink hash={d.txHash} chain={explorerOf(d.chainId)} />
      </ZTd>
      <ZTd slot='full'>
        <ZPill tone={meta.tone} dot>
          {meta.label}
        </ZPill>
        {d.ignoreReason && (
          <span className='text-z-muted mt-1 block max-w-[220px] text-[11px] break-words whitespace-normal max-[760px]:max-w-none'>
            {d.ignoreReason}
          </span>
        )}
      </ZTd>
      {actions && (
        <ZTd
          slot='full'
          align='right'
          className={cn(
            d.status !== DepositStatus.UNKNOWN &&
              d.status !== DepositStatus.IGNORED &&
              'max-[760px]:hidden'
          )}
        >
          <RowActions deposit={d} actions={actions} />
        </ZTd>
      )}
    </tr>
  );
}
