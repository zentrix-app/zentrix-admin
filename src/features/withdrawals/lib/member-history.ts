import { WithdrawalTab, type WithdrawalView } from '../types';

// Same window as wallet-svc's approval rule
const APPROVAL_WINDOW_MS = 24 * 60 * 60 * 1000;

export interface MemberHistory {
  // Requests that took this one over the approval threshold, itself included
  windowAmount: number;
  windowCount: number;
  paidAmount: number;
  paidCount: number;
  // Earlier payouts to the same address
  paidToAddress: number;
}

const total = (rows: WithdrawalView[]) => rows.reduce((sum, row) => sum + row.amount, 0);

// What the member withdrew around and before this request. Like the backend, the 24-hour total leaves out
// refunded requests and those an admin already approved
export function memberHistory(view: WithdrawalView, rows: WithdrawalView[]): MemberHistory {
  const others = rows.filter((row) => row.user.id === view.user.id && row.id !== view.id);
  const until = view.createdAt.getTime();
  const inWindow = others.filter((row) => {
    const at = row.createdAt.getTime();
    return (
      at <= until &&
      at >= until - APPROVAL_WINDOW_MS &&
      row.tab !== WithdrawalTab.FAILED &&
      !row.approvedAt
    );
  });
  const paid = others.filter((row) => row.tab === WithdrawalTab.SUCCESS);
  const address = view.address?.toLowerCase();
  return {
    windowAmount: view.amount + total(inWindow),
    windowCount: inWindow.length + 1,
    paidAmount: total(paid),
    paidCount: paid.length,
    paidToAddress: address ? paid.filter((row) => row.address?.toLowerCase() === address).length : 0
  };
}
