import { ZDetailActions } from '@/components/zentrix/detail-pane';
import { ZCard, ZCardBody, ZPill, zText } from '@/components/zentrix/primitives';
import { Capability } from '@/features/team/capabilities';
import { useCurrentAdmin } from '@/features/team/hooks/use-current-admin';
import { WithdrawalSource } from '@/features/wallet/api/types';
import { cn } from '@/lib/utils';
import { CHAIN_TONE, EXPLORER_LABEL, SOURCE_LABEL, TAB_LABEL, TAB_TONE } from '../constants';
import type { SettleDialog } from '../hooks/use-row-selection';
import { shortHash } from '../lib/format';
import { ChainState, type WithdrawalView } from '../types';
import { ApprovalContext } from './approval-context';
import { WithdrawalActions } from './withdrawal-actions';
import { WithdrawalTimeline } from './withdrawal-timeline';

const EXPLORER_NOTE: Record<ChainState, string> = {
  [ChainState.QUEUED]: 'Tiền vẫn được giữ. Hệ thống tự gửi khi vault chi được, không cần thao tác.',
  [ChainState.REFUSED]:
    'Hệ thống không gửi lại. Quá hạn mà giao dịch vẫn không lên chain thì tự hoàn tiền, không cần thao tác.',
  [ChainState.NOT_FOUND]: 'Chưa đủ điều kiện hoàn tiền: cần báo Fail hoặc nonce chưa dùng.',
  [ChainState.PENDING]: 'Tự xác nhận khi đủ block, không cần thao tác.',
  [ChainState.CONFIRMED]: 'Giao dịch đã đủ block xác nhận.',
  [ChainState.FAILED]: 'Tiền đã trả về số dư Khả dụng của người rút.',
  [ChainState.NOT_SENT]: 'Chưa có tx để kiểm tra.'
};

const NEVER_SENT_NOTE = 'Lệnh chưa từng gửi lên chain, chỉ gửi sau khi được duyệt.';

// `.ch` header with a two-line title block
export const DETAIL_HEADER_CLASS =
  'flex flex-wrap items-center justify-between gap-3 px-6 pt-5 max-[760px]:px-4 max-[760px]:pt-4';

interface WithdrawalDetailProps {
  view: WithdrawalView;
  // Every loaded withdrawal, for the member's history
  rows: WithdrawalView[];
  complete: boolean;
  onAction: (dialog: SettleDialog) => void;
}

export function WithdrawalDetail({ view, rows, complete, onAction }: WithdrawalDetailProps) {
  const { can } = useCurrentAdmin();
  // A rejected request never had a transaction, so the explorer has nothing to report
  const noTx = view.chain.state === ChainState.FAILED && !view.txHash;
  const explorerState = noTx ? ChainState.NOT_SENT : view.chain.state;
  const subtitle = [view.user.name, view.user.tier, view.tenant.name].filter(Boolean).join(' · ');
  return (
    <ZCard span={4} aria-label={`Chi tiết ${view.code}`} className='self-start'>
      <div className={DETAIL_HEADER_CLASS}>
        <div className='min-w-0'>
          <h2 className='m-0 font-mono text-[15px] font-semibold'>{view.code}</h2>
          <div className='text-z-muted truncate text-[11px]'>{subtitle}</div>
        </div>
        <div className='flex flex-wrap gap-1.5'>
          {view.source === WithdrawalSource.AUTO && (
            <ZPill tone='info'>{SOURCE_LABEL[view.source]}</ZPill>
          )}
          <ZPill tone={TAB_TONE[view.tab]}>{TAB_LABEL[view.tab]}</ZPill>
        </div>
      </div>
      <ZCardBody className='gap-4'>
        <div>
          <div className={zText.mid}>
            {view.amountText} <span className={cn(zText.unit, 'text-[13px]')}>{view.currency}</span>
          </div>
          <div className='text-z-muted text-[11px]'>
            Nhận {view.netAmountText}
            {view.address && (
              <>
                {' · ví '}
                <span className={zText.mono} title={view.address}>
                  {shortHash(view.address)}
                </span>
              </>
            )}
          </div>
        </div>
        <WithdrawalTimeline view={view} />
        <div className='border-z-line-soft bg-z-sunken rounded-[14px] border px-3.5 py-3 text-[12px]'>
          <div className='flex items-center justify-between gap-2'>
            <b className='font-semibold'>BscScan</b>
            <ZPill tone={CHAIN_TONE[explorerState]}>{EXPLORER_LABEL[explorerState]}</ZPill>
          </div>
          <div className='text-z-muted mt-1 text-[11px]'>
            {view.approvable ? NEVER_SENT_NOTE : EXPLORER_NOTE[view.chain.state]}
          </div>
        </div>
        {view.approvable && can(Capability.SETTLE_WITHDRAWAL, view.tenantId) && (
          <ApprovalContext view={view} rows={rows} complete={complete} />
        )}
        <ZDetailActions>
          <WithdrawalActions view={view} onAction={onAction} />
        </ZDetailActions>
      </ZCardBody>
    </ZCard>
  );
}
