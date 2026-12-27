// Daily measures; MEMBER_TOTAL is the current headcount. COMMISSION rows are before clawback, its totals are net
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

// Agent tier of the row's member: beneficiary for commission, trader for trades
export enum Tier {
  F0 = 'F0',
  F1 = 'F1',
  F2 = 'F2',
  // Trades on MT accounts with no owner yet
  NONE = 'NONE'
}

// Counters kept beside the measures, only for the operating goals
export enum GoalFact {
  WD_CONFIRMED = 'wdConfirmed',
  WD_FAST = 'wdFast',
  LINKED = 'linked'
}

export type FactKey = Measure | GoalFact;

export interface DimOption {
  id: string;
  label: string;
  initials?: string;
  tone?: AvatarTone;
  // Owning tenant of an agent
  tenant?: string;
  joinedAt?: string;
}

export interface AnalyticsTenant {
  code: string;
  name: string;
  initial: string;
  markTone: AvatarTone;
  // Latest statement status per day (YYYY-MM-DD)
  statements: Record<string, string>;
}

// One aggregated row: day index (absent for headcounts), dimension keys and value
export interface FactRow {
  i: number;
  keys: Partial<Record<Dim, string>>;
  v: number;
}

export interface AnalyticsDataset {
  // Last day of data (today in the report time zone)
  asOf: string;
  days: string[];
  tenants: AnalyticsTenant[];
  options: Record<Dim, DimOption[]>;
  facts: Record<FactKey, FactRow[]>;
}

// Decimal places shown per measure
export const MEASURE_DIGITS: Record<Measure, number> = {
  [Measure.COMMISSION]: 2,
  [Measure.CLAWBACK]: 2,
  [Measure.LOT]: 2,
  [Measure.TRADES]: 0,
  [Measure.NEW_MEMBERS]: 0,
  [Measure.WD_COUNT]: 0,
  [Measure.WD_AMOUNT]: 2,
  [Measure.MEMBER_TOTAL]: 0
};
