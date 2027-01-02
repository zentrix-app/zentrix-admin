import * as React from 'react';
import { Icons } from '@/components/icons';
import { TxHashLink } from '@/features/payout/components/tx-hash-link';
import { explorerOf } from '@/features/settlements/lib/chain';
import { WithdrawalSource } from '@/features/wallet/api/types';
import { cn } from '@/lib/utils';
import { queueReasonLabel, sendErrorLabel } from '../constants';
import { formatDayTime, formatTime } from '../lib/format';
import { ChainState, WithdrawalTab, type WithdrawalView } from '../types';

enum StepTone {
  DONE = 'done',
  WARN = 'warn',
  INFO = 'info',
  DOWN = 'down',
  IDLE = 'idle'
}

const STEP_TONE: Record<StepTone, string> = {
  [StepTone.DONE]: 'bg-z-up-soft text-z-up',
  [StepTone.WARN]: 'bg-z-warn-soft text-z-warn',
  [StepTone.INFO]: 'bg-z-info-soft text-z-info',
  [StepTone.DOWN]: 'bg-z-down-soft text-z-down',
  [StepTone.IDLE]: 'bg-z-neutral-soft text-z-muted'
};

const STEP_ICON: Record<StepTone, React.ComponentType<{ className?: string }>> = {
  [StepTone.DONE]: Icons.zCheck,
  [StepTone.WARN]: Icons.zClock,
  [StepTone.INFO]: Icons.zClock,
  [StepTone.DOWN]: Icons.close,
  [StepTone.IDLE]: Icons.zClock
};

interface Step {
  key: string;
  tone: StepTone;
  title: string;
  detail: React.ReactNode;
}

// Second line of the "not sent" step where waiting for a signature would be wrong
const UNSENT_DETAIL: Partial<Record<WithdrawalTab, string>> = {
  [WithdrawalTab.APPROVAL]: 'Chỉ gửi sau khi được duyệt',
  [WithdrawalTab.REVIEW]: 'Không có tx hash, nhưng vẫn có thể đã gửi',
  [WithdrawalTab.FAILED]: 'Không có tx nào được ghi nhận'
};

function chainStep(view: WithdrawalView): Step {
  const { state, block, failureReason, checkedAt, payoutStatus } = view.chain;
  const settled = view.settledAt ? formatDayTime(view.settledAt) : '—';
  const lastCheck = checkedAt ? `payout-svc cập nhật ${formatDayTime(checkedAt)}` : '';
  const steps: Record<ChainState, Omit<Step, 'key'>> = {
    [ChainState.NOT_FOUND]: {
      tone: StepTone.WARN,
      title: 'Cần xem xét',
      detail: failureReason ?? (lastCheck || 'Watcher chưa xác nhận được tx')
    },
    [ChainState.REFUSED]: {
      tone: StepTone.WARN,
      title: 'Chờ hết hạn để hoàn tiền',
      detail: lastCheck || 'Chờ watcher kiểm tra'
    },
    [ChainState.PENDING]: {
      tone: StepTone.INFO,
      title: 'Đang chờ xác nhận',
      detail: [payoutStatus, lastCheck].filter(Boolean).join(' · ') || 'Chờ watcher kiểm tra'
    },
    [ChainState.CONFIRMED]: {
      tone: StepTone.DONE,
      title: block ? `Đã xác nhận ở block #${block}` : 'Đã xác nhận',
      detail: settled
    },
    [ChainState.FAILED]: {
      tone: StepTone.DOWN,
      title: 'Thất bại, đã hoàn tiền',
      detail: failureReason ? `${failureReason} · ${settled}` : settled
    },
    [ChainState.NOT_SENT]: { tone: StepTone.IDLE, title: 'Chờ xác nhận trên chain', detail: '—' },
    [ChainState.QUEUED]: { tone: StepTone.IDLE, title: 'Chờ xác nhận trên chain', detail: '—' }
  };
  return { key: 'chain', ...steps[state] };
}

// Only withdrawals that take the user's 24-hour total over the threshold go through this step
function approvalStep(view: WithdrawalView): Step[] {
  if (view.approvable) {
    return [
      {
        key: 'approval',
        tone: StepTone.WARN,
        title: 'Chờ quản trị viên duyệt',
        detail: 'Tổng rút trong 24 giờ vượt ngưỡng duyệt tay, tiền đang được giữ'
      }
    ];
  }
  if (!view.approvedAt) return [];
  return [
    {
      key: 'approval',
      tone: StepTone.DONE,
      title: 'Đã duyệt',
      detail: formatDayTime(view.approvedAt)
    }
  ];
}

function queuedStep({ queueReason, nextAttemptAt }: WithdrawalView['chain']): Step {
  const next = nextAttemptAt && `thử lại ${formatDayTime(nextAttemptAt)}`;
  return {
    key: 'sent',
    tone: StepTone.WARN,
    title: 'Đang xếp hàng, chưa gửi',
    detail: [queueReasonLabel(queueReason), next].filter(Boolean).join(' · ')
  };
}

function sentStep(view: WithdrawalView): Step {
  if (view.chain.state === ChainState.QUEUED) return queuedStep(view.chain);
  const refused = view.chain.state === ChainState.REFUSED;
  const waiting = refused || view.chain.state === ChainState.PENDING;
  return view.txHash
    ? {
        key: 'sent',
        tone: refused ? StepTone.WARN : StepTone.DONE,
        title: refused ? 'Gửi lên chain không thành công' : 'Gửi lên chain',
        detail: (
          <>
            {waiting && view.chain.sendError && <div>{sendErrorLabel(view.chain.sendError)}</div>}
            <TxHashLink hash={view.txHash} chain={explorerOf(view.chain.chainId)} />
            {view.broadcastAt && ` · ${formatTime(view.broadcastAt)}`}
          </>
        )
      }
    : {
        key: 'sent',
        tone: StepTone.IDLE,
        title: 'Chưa gửi lên chain',
        detail: UNSENT_DETAIL[view.tab] ?? 'Đang chờ ký và gửi'
      };
}

function buildSteps(view: WithdrawalView): Step[] {
  return [
    {
      key: 'created',
      tone: StepTone.DONE,
      title:
        view.source === WithdrawalSource.AUTO
          ? 'Hệ thống tự tạo lệnh, giữ tiền'
          : 'Tạo lệnh, giữ tiền',
      detail: formatDayTime(view.createdAt)
    },
    ...approvalStep(view),
    sentStep(view),
    chainStep(view)
  ];
}

// Detail card steps drawn as `.chk` round markers
export function WithdrawalTimeline({ view }: { view: WithdrawalView }) {
  return (
    <ol className='flex flex-col gap-3'>
      {buildSteps(view).map((step) => {
        const Icon = STEP_ICON[step.tone];
        return (
          <li key={step.key} className='flex gap-2.5'>
            <span
              aria-hidden='true'
              className={cn(
                'inline-flex size-5 shrink-0 items-center justify-center rounded-full',
                STEP_TONE[step.tone]
              )}
            >
              <Icon className='size-3' />
            </span>
            <div className='text-[12px]'>
              <b className='font-semibold'>{step.title}</b>
              <div className='text-z-muted text-[11px]'>{step.detail}</div>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
