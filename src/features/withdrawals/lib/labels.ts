import { CHAIN_LABEL } from '../constants';
import { ChainState, WithdrawalTab, type WithdrawalView } from '../types';
import { formatDayTime, formatDuration, minutesBetween } from './format';

export function chainLabel(view: WithdrawalView): string {
  const { state, block } = view.chain;
  return state === ChainState.CONFIRMED && block
    ? `${CHAIN_LABEL[state]} · #${block}`
    : CHAIN_LABEL[state];
}

const UNSENT = new Set([ChainState.NOT_SENT, ChainState.QUEUED]);

export interface SentHint {
  text: string;
  className: string;
}

// Second line under the broadcast time: how long it has waited, or when it settled
export function sentHint(view: WithdrawalView, now: Date): SentHint {
  const since = view.broadcastAt ?? view.createdAt;
  const waited = formatDuration(minutesBetween(since, now));
  const hints: Record<WithdrawalTab, SentHint> = {
    [WithdrawalTab.REVIEW]: { text: `chờ ${waited}`, className: 'text-z-warn-text' },
    [WithdrawalTab.APPROVAL]: { text: `chờ duyệt ${waited}`, className: 'text-z-warn-text' },
    [WithdrawalTab.RUNNING]: {
      text: UNSENT.has(view.chain.state) ? `tạo ${waited} trước` : `chờ ${waited}`,
      className: 'text-z-muted'
    },
    [WithdrawalTab.SUCCESS]: {
      text: view.settledAt ? `xong ${formatDayTime(view.settledAt)}` : 'đã xác nhận',
      className: 'text-z-up-text'
    },
    [WithdrawalTab.FAILED]: {
      text: view.settledAt ? `đã hoàn ${formatDayTime(view.settledAt)}` : 'đã hoàn',
      className: 'text-z-muted'
    },
    [WithdrawalTab.ALL]: { text: '', className: '' }
  };
  return hints[view.tab];
}
