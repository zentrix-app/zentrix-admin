import { AgentDto } from './api/types';
import { AgentSortKey, SortDir } from './constants';

export interface AgentSort {
  key: AgentSortKey;
  dir: SortDir;
}

export const tenantLabel = (code: string, name?: string): string => name ?? code;

const SORT_VALUE: Record<AgentSortKey, (a: AgentDto) => string | number> = {
  [AgentSortKey.NAME]: (a) => a.name,
  [AgentSortKey.TENANT]: (a) => tenantLabel(a.tenantCode),
  [AgentSortKey.TRADERS]: (a) => a.traders,
  [AgentSortKey.LOTS]: (a) => a.lots,
  [AgentSortKey.COMMISSION]: (a) => a.commissionUsd,
  [AgentSortKey.CHANGE]: (a) => a.changePct ?? Number.NEGATIVE_INFINITY,
  [AgentSortKey.CLAWBACK]: (a) => a.clawbackPct
};

const collator = new Intl.Collator('vi');

// Stable sort; ties fall back to commission, highest first
export function sortAgents(rows: AgentDto[], sort: AgentSort): AgentDto[] {
  const pick = SORT_VALUE[sort.key];
  const sign = sort.dir === SortDir.ASC ? 1 : -1;
  return rows.toSorted((a, b) => {
    const va = pick(a);
    const vb = pick(b);
    const diff =
      typeof va === 'number' && typeof vb === 'number'
        ? va - vb
        : collator.compare(String(va), String(vb));
    return diff * sign || b.commissionUsd - a.commissionUsd;
  });
}

// Case- and diacritic-insensitive text for search
const normalize = (text: string): string =>
  text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/đ/gi, 'd')
    .toLowerCase();

export function matchesAgent(agent: AgentDto, query: string): boolean {
  return normalize(agent.name).includes(normalize(query.trim()));
}

// 11.2 → "▲ 11.2%", -3.1 → "▼ 3.1%", null → "mới"
export const formatChange = (pct: number | null): string =>
  pct === null ? 'mới' : `${pct < 0 ? '▼' : '▲'} ${Math.abs(pct).toFixed(1)}%`;

export const changeWord = (pct: number | null): string =>
  pct === null ? 'kỳ trước chưa có' : pct < 0 ? 'giảm' : 'tăng';

// "Mới" on every agent says nothing, and neither does a change of zero on all of them
export const hasComparison = (agents: AgentDto[]): boolean => agents.some((a) => !!a.changePct);

export const isDown = (pct: number | null): boolean => pct !== null && pct < 0;

// A rate always names what it is a share of; without a deal it says who keeps the money
export const r1Text = (pct: number | null): string =>
  pct === null ? 'Chưa đặt, F0 giữ 100%' : `${pct}% số sàn trả`;

export const r2Text = (pct: number | null): string =>
  pct === null ? 'Chưa đặt, F1 giữ cả phần của nhánh' : `${pct}% phần của nhánh`;

export const formatPct = (pct: number): string => `${pct.toFixed(1)}%`;
