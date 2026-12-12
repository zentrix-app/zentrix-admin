// Daily measures stored per tenant; MEMBER_TOTAL is a point-in-time headcount
export enum Measure {
  COMMISSION = 'commission',
  CLAWBACK = 'clawback',
  LOT = 'lot',
  TRADES = 'trades',
  NEW_MEMBERS = 'newMembers',
  WD_COUNT = 'wdCount',
  WD_AMOUNT = 'wdAmount',
  MEMBER_TOTAL = 'memberTotal'
}

// KPI tabs on the overview
export enum Kpi {
  COMMISSION = 'commission',
  LOT = 'lot',
  TRADES = 'trades',
  NEW_MEMBERS = 'members',
  WITHDRAWALS = 'withdrawals'
}

// Filter / breakdown dimensions; values double as URL param names
export enum Dim {
  TENANT = 'tenant',
  TIER = 'tier',
  AGENT = 'agent',
  SYMBOL = 'symbol',
  COUNTRY = 'country',
  CITY = 'city',
  ACCOUNT = 'account',
  WD_SIZE = 'wd',
  KIND = 'kind'
}

export enum WdSize {
  SMALL = 'small',
  LARGE = 'large'
}

export enum CommissionKind {
  PROCESSED = 'processed',
  CLAWBACK = 'clawback'
}

export type AvatarTone = 1 | 2 | 3 | 4 | 5;

export interface DimOption {
  id: string;
  label: string;
  initials?: string;
  tone?: AvatarTone;
  // Owning tenant (agents) or country (cities)
  tenant?: string;
  parent?: string;
  joinedAt?: string;
}

export interface AnalyticsTenant {
  code: string;
  name: string;
  // Short tag appended to agent names, e.g. "[Sàn B]"
  short: string;
  initial: string;
  markTone?: AvatarTone;
  memberCount: number;
  linkedCount: number;
  // Share of withdrawals completed under 5 minutes
  fastWithdrawalRatio: number;
  // Statement days that were partial or failed
  statementIssueDays: string[];
}

export type ShareTable = Record<string, number>;
export type DailySeries = Record<Measure, number[]>;

export interface AnalyticsDataset {
  asOf: string;
  days: string[];
  tenants: AnalyticsTenant[];
  options: Record<Dim, DimOption[]>;
  series: Record<string, DailySeries>;
  // Static shares per tenant: tier, symbol, account, city
  shares: Record<string, Partial<Record<Dim, ShareTable>>>;
  // Withdrawal size split, keyed by WD measure
  wdShares: Partial<Record<Measure, ShareTable>>;
  // Agent share of its tenant per day (sums to 1 per tenant-day)
  agentShares: Record<string, number[]>;
}
