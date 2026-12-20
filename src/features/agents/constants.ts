import { ZRange, Z_RANGE_LABEL } from '@/components/zentrix/range-select';
import { AgentDto } from './api/types';

export enum AgentSortKey {
  NAME = 'NAME',
  TENANT = 'TENANT',
  TRADERS = 'TRADERS',
  LOTS = 'LOTS',
  COMMISSION = 'COMMISSION',
  CHANGE = 'CHANGE',
  CLAWBACK = 'CLAWBACK'
}

export enum SortDir {
  ASC = 'ascending',
  DESC = 'descending'
}

export enum AgentScopeFilter {
  ALL = 'ALL',
  CLAWBACK = 'CLAWBACK'
}

export interface AgentColumn {
  key: AgentSortKey;
  label: string;
  // Lowercase name for the "sorted by" summary
  phrase: string;
  numeric: boolean;
}

export const AGENT_COLUMNS: AgentColumn[] = [
  { key: AgentSortKey.NAME, label: 'Đại lý', phrase: 'tên', numeric: false },
  { key: AgentSortKey.TENANT, label: 'Sàn', phrase: 'sàn', numeric: false },
  { key: AgentSortKey.TRADERS, label: 'Trader', phrase: 'trader', numeric: true },
  { key: AgentSortKey.LOTS, label: 'Lot', phrase: 'lot', numeric: true },
  { key: AgentSortKey.COMMISSION, label: 'Hoa hồng (USD)', phrase: 'hoa hồng', numeric: true },
  { key: AgentSortKey.CHANGE, label: 'Thay đổi', phrase: 'thay đổi', numeric: true },
  { key: AgentSortKey.CLAWBACK, label: 'Thu hồi', phrase: 'thu hồi', numeric: true }
];

export const AGENT_COLUMN_BY_KEY = new Map(AGENT_COLUMNS.map((c) => [c.key, c]));

export const SORT_DIR_PHRASE: Record<SortDir, string> = {
  [SortDir.ASC]: 'tăng dần',
  [SortDir.DESC]: 'giảm dần'
};

export const AGENT_SCOPE_LABEL: Record<AgentScopeFilter, string> = {
  [AgentScopeFilter.ALL]: 'Tất cả',
  [AgentScopeFilter.CLAWBACK]: 'Có thu hồi'
};

export const AGENT_SCOPE_PREDICATE: Record<AgentScopeFilter, (a: AgentDto) => boolean> = {
  [AgentScopeFilter.ALL]: () => true,
  [AgentScopeFilter.CLAWBACK]: (a) => a.clawbackPct > 0
};

// Short tenant names used in dense table cells
export const TENANT_SHORT_LABEL: Record<string, string> = {
  exness: 'Exness',
  sanb: '[Sàn B]',
  sanc: '[Sàn C]'
};

export const DEFAULT_SORT = { key: AgentSortKey.COMMISSION, dir: SortDir.DESC } as const;
export const DEFAULT_RANGE = ZRange.DAYS_30;
export const PAGE_SIZE = 8;
// Clawback share at or above this is flagged red
export const CLAWBACK_ALERT_PCT = 2;
export const ALL_TENANTS_LABEL = 'Tất cả sàn';
export const AGENT_PARAM = 'agent';
export const MEMBERS_QUERY_PARAM = 'q';
export const CSV_FILENAME = 'zentrix-dai-ly-f1.csv';

export const CSV_HEADER = [
  'Đại lý',
  'Mã giới thiệu',
  'Sàn',
  'Trader',
  'Lot',
  'Hoa hồng (USD)',
  'Thay đổi (%)',
  'Thu hồi (%)'
];

// "30 ngày qua" → "30 ngày" for compact period labels
export const rangeShortLabel = (range: ZRange): string => Z_RANGE_LABEL[range].replace(/ qua$/, '');
