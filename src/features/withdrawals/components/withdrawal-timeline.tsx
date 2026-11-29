import * as React from 'react';
import { Icons } from '@/components/icons';
import { TxHashLink } from '@/features/payout/components/tx-hash-link';
import { cn } from '@/lib/utils';
import { REQUIRED_CONFIRMATIONS } from '../constants';
import { formatDayTime, formatTime, minutesAgo } from '../lib/format';
import { ChainState, type WithdrawalView } from '../types';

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

function chainStep(view: WithdrawalView, now: Date): Step {
  const { state, checkCount, lastCheckMinAgo, confirmations } = view.chain;
  const settled = view.settledAt ? formatDayTime(view.settledAt) : '—';
  const lastCheck =
    lastCheckMinAgo === undefined
      ? ''
      : ` · lần cuối ${formatTime(minutesAgo(lastCheckMinAgo, now))}`;
  const steps: Record<ChainState, Omit<Step, 'key'>> = {
    [ChainState.NOT_FOUND]: {
      tone: StepTone.WARN,
      title: 'Chưa thấy trên chain',
      detail: checkCount ? `Tự kiểm tra ${checkCount} lần${lastCheck}` : 'Chờ watcher kiểm tra'
    },
    [ChainState.PENDING]: {
      tone: StepTone.INFO,
      title: 'Đang chờ xác nhận',
      detail: `${confirmations ?? 0}/${REQUIRED_CONFIRMATIONS} block${lastCheck}`
    },
    [ChainState.CONFIRMED]: {
      tone: StepTone.DONE,
      title: `Đủ ${REQUIRED_CONFIRMATIONS} block`,
      detail: settled
    },
    [ChainState.FAILED]: { tone: StepTone.DOWN, title: 'Thất bại, đã hoàn tiền', detail: settled },
    [ChainState.NOT_SENT]: { tone: StepTone.IDLE, title: 'Chờ xác nhận trên chain', detail: '—' }
  };
  return { key: 'chain', ...steps[state] };
}

function buildSteps(view: WithdrawalView, now: Date): Step[] {
  const sent: Step = view.txHash
    ? {
        key: 'sent',
        tone: StepTone.DONE,
        title: 'Gửi lên chain',
        detail: (
          <>
            <TxHashLink hash={view.txHash} />
            {view.broadcastAt && ` · ${formatTime(view.broadcastAt)}`}
          </>
        )
      }
    : {
        key: 'sent',
        tone: StepTone.IDLE,
        title: 'Chưa gửi lên chain',
        detail: 'Đang chờ ký và gửi'
      };
  return [
    {
      key: 'created',
      tone: StepTone.DONE,
      title: 'Tạo lệnh, giữ tiền',
      detail: formatDayTime(view.createdAt)
    },
    sent,
    chainStep(view, now)
  ];
}

// Detail card steps drawn as `.chk` round markers
export function WithdrawalTimeline({ view, now }: { view: WithdrawalView; now: Date }) {
  return (
    <ol className='flex flex-col gap-3'>
      {buildSteps(view, now).map((step) => {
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
