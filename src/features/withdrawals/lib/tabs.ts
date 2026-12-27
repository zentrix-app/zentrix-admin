import { TAB_ORDER, WORK_TABS } from '../constants';
import { WithdrawalTab, type WithdrawalView } from '../types';

const TABS = new Set<string>(TAB_ORDER);

const isTab = (value: string | null): value is WithdrawalTab => !!value && TABS.has(value);

// Tab named by a link; anything unknown is no choice
export const tabFromLink = (value: string | null): WithdrawalTab | undefined =>
  isTab(value) ? value : undefined;

// Where the page opens: the tab of a linked withdrawal, else the first queue with work, else everything
export function openingTab(rows: WithdrawalView[], linkedId?: string): WithdrawalTab {
  const linked = linkedId ? rows.find((row) => row.id === linkedId) : undefined;
  if (linked) return linked.tab;
  return WORK_TABS.find((tab) => rows.some((row) => row.tab === tab)) ?? WithdrawalTab.ALL;
}

export interface TabTotal {
  count: number;
  amount: number;
}

export function tabTotals(rows: WithdrawalView[]): Record<WithdrawalTab, TabTotal> {
  const totals = Object.fromEntries(
    TAB_ORDER.map((tab) => [tab, { count: 0, amount: 0 }])
  ) as Record<WithdrawalTab, TabTotal>;
  for (const row of rows) {
    for (const total of [totals[row.tab], totals[WithdrawalTab.ALL]]) {
      total.count += 1;
      total.amount += row.amount;
    }
  }
  return totals;
}
