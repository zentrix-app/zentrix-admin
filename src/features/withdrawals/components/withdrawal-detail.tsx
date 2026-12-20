import { Icons } from '@/components/icons';
import { ZButton, ZCard, ZCardBody, ZPill, zText } from '@/components/zentrix/primitives';
import { formatAmount } from '@/lib/format-number';
import { cn } from '@/lib/utils';
import { CHAIN_TONE, EXPLORER_LABEL, TAB_LABEL, TAB_TONE } from '../constants';
import { shortHash } from '../lib/format';
import { ChainState, WithdrawalTab, type WithdrawalView } from '../types';
import { WithdrawalTimeline } from './withdrawal-timeline';

const EXPLORER_NOTE: Record<ChainState, string> = {
  [ChainState.NOT_FOUND]: 'Chưa đủ điều kiện hoàn tiền: cần báo Fail hoặc nonce chưa dùng.',
  [ChainState.PENDING]: 'Tự xác nhận khi đủ block, không cần thao tác.',
  [ChainState.CONFIRMED]: 'Giao dịch đã đủ block xác nhận.',
  [ChainState.FAILED]: 'Tiền đã trả về số dư Khả dụng của người rút.',
  [ChainState.NOT_SENT]: 'Chưa có tx để kiểm tra.'
};

// `.ch` header with a two-line title block
export const DETAIL_HEADER_CLASS =
  'flex flex-wrap items-center justify-between gap-3 px-6 pt-5 max-[760px]:px-4 max-[760px]:pt-4';

interface WithdrawalDetailProps {
  view: WithdrawalView;
  now: Date;
  onConfirm: () => void;
  onRefund: () => void;
}

export function WithdrawalDetail({ view, now, onConfirm, onRefund }: WithdrawalDetailProps) {
  const subtitle = [view.user.name, view.user.tier, view.tenant.name].filter(Boolean).join(' · ');
  return (
    <ZCard span={4} aria-label={`Chi tiết ${view.code}`} className='self-start'>
      <div className={DETAIL_HEADER_CLASS}>
        <div className='min-w-0'>
          <h2 className='m-0 font-mono text-[15px] font-semibold'>{view.code}</h2>
          <div className='text-z-muted truncate text-[11px]'>{subtitle}</div>
        </div>
        <ZPill tone={TAB_TONE[view.tab]}>{TAB_LABEL[view.tab]}</ZPill>
      </div>
      <ZCardBody className='gap-4'>
        <div>
          <div className={zText.mid}>
            {formatAmount(view.amount)}{' '}
            <span className={cn(zText.unit, 'text-[13px]')}>{view.currency}</span>
          </div>
          <div className='text-z-muted text-[11px]'>
            Nhận {formatAmount(view.netAmount)}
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
        <WithdrawalTimeline view={view} now={now} />
        <div className='border-z-line-soft bg-z-sunken rounded-[14px] border px-3.5 py-3 text-[12px]'>
          <div className='flex items-center justify-between gap-2'>
            <b className='font-semibold'>BscScan</b>
            <ZPill tone={CHAIN_TONE[view.chain.state]}>{EXPLORER_LABEL[view.chain.state]}</ZPill>
          </div>
          <div className='text-z-muted mt-1 text-[11px]'>{EXPLORER_NOTE[view.chain.state]}</div>
        </div>
        <ZButton className='w-full' disabled={!view.settleable} onClick={onConfirm}>
          <Icons.zCheck /> Xác nhận thành công…
        </ZButton>
        <ZButton
          className='text-z-down-text border-z-down-soft hover:text-z-down-text w-full'
          disabled={!view.settleable}
          onClick={onRefund}
        >
          Hoàn tiền…
        </ZButton>
        <div className='text-z-muted text-[11px]'>
          {view.tab === WithdrawalTab.REVIEW
            ? 'Cả hai đều mở hộp xác nhận, cần nhập lại mã lệnh và được ghi vào nhật ký.'
            : 'Chỉ lệnh Cần xem xét mới được xác nhận hoặc hoàn tiền thủ công.'}
        </div>
      </ZCardBody>
    </ZCard>
  );
}
