import * as React from 'react';
import { Icons } from '@/components/icons';
import { isProven, SettleFailure, type SettleProblem } from '../lib/settle-error';
import { SettleBanner } from './settle-dialog-shell';

interface SettleProblemNoticeProps {
  problem: SettleProblem;
  // What did not happen, e.g. "Chưa hoàn tiền"
  title: string;
  // Next step after a refusal
  hint: React.ReactNode;
  // Next step when the chain has already proven the opposite
  provenHint?: React.ReactNode;
}

const UNREADABLE_TEXT =
  'không đọc được blockchain lúc này nên chưa biết giao dịch đã thành công hay chưa. Thử lại sau ít phút.';

// Says why nothing was changed, and that the held money is still there
export function SettleProblemNotice({
  problem,
  title,
  hint,
  provenHint
}: SettleProblemNoticeProps) {
  const unreadable = problem.failure === SettleFailure.CHAIN_UNREADABLE;
  return (
    <div role='alert'>
      <SettleBanner tone='up' icon={<Icons.alertCircle />}>
        <b className='text-z-fg'>{title}:</b> {unreadable ? UNREADABLE_TEXT : `${problem.reason}.`}{' '}
        {isProven(problem) && provenHint ? provenHint : hint}
      </SettleBanner>
    </div>
  );
}
