// Sample dimension catalog anchored on the Redesign canvas names and splits
export { AGENT_SEEDS, type AgentSeed } from './catalog-agents';
import { CommissionKind, type DimOption, type ShareTable, WdSize } from './types';

export const SYMBOL_OPTIONS: DimOption[] = [
  { id: 'XAUUSD', label: 'XAUUSD' },
  { id: 'EURUSD', label: 'EURUSD' },
  { id: 'GBPUSD', label: 'GBPUSD' },
  { id: 'USTEC', label: 'USTEC' },
  { id: 'BTCUSD', label: 'BTCUSD' },
  { id: 'USDJPY', label: 'USDJPY' }
];

export const ACCOUNT_OPTIONS: DimOption[] = [
  { id: 'standard', label: 'Standard' },
  { id: 'pro', label: 'Pro' },
  { id: 'raw', label: 'Raw Spread' },
  { id: 'zero', label: 'Zero' }
];

export const TIER_OPTIONS: DimOption[] = [
  { id: 'f1', label: 'F1 trực tiếp' },
  { id: 'f2', label: 'F2' },
  { id: 'f3', label: 'F3 trở xuống' }
];

export const COUNTRY_OPTIONS: DimOption[] = [
  { id: 'VN', label: 'Việt Nam' },
  { id: 'TH', label: 'Thái Lan' },
  { id: 'ID', label: 'Indonesia' },
  { id: 'MY', label: 'Malaysia' },
  { id: 'OTHER', label: 'Khác' }
];

// Country commission split from the canvas (41,210.40 of 52,418.20 for Việt Nam, …)
export const COUNTRY_SHARES: ShareTable = {
  VN: 41210.4 / 52418.2,
  TH: 4980.1 / 52418.2,
  ID: 3140 / 52418.2,
  MY: 1830.5 / 52418.2,
  OTHER: 1257.2 / 52418.2
};

// City weight inside its country
export const CITY_SEEDS: (DimOption & { parent: string; weight: number })[] = [
  { id: 'hcm', label: 'TP. Hồ Chí Minh', parent: 'VN', weight: 0.46 },
  { id: 'hn', label: 'Hà Nội', parent: 'VN', weight: 0.34 },
  { id: 'dn', label: 'Đà Nẵng', parent: 'VN', weight: 0.1 },
  { id: 'hp', label: 'Hải Phòng', parent: 'VN', weight: 0.06 },
  { id: 'ct', label: 'Cần Thơ', parent: 'VN', weight: 0.04 },
  { id: 'bkk', label: 'Bangkok', parent: 'TH', weight: 0.74 },
  { id: 'cnx', label: 'Chiang Mai', parent: 'TH', weight: 0.26 },
  { id: 'jkt', label: 'Jakarta', parent: 'ID', weight: 0.7 },
  { id: 'sub', label: 'Surabaya', parent: 'ID', weight: 0.3 },
  { id: 'kul', label: 'Kuala Lumpur', parent: 'MY', weight: 1 },
  { id: 'other', label: 'Khác', parent: 'OTHER', weight: 1 }
];

export const WD_SIZE_OPTIONS: DimOption[] = [
  { id: WdSize.SMALL, label: '≤ 1,000 USDT' },
  { id: WdSize.LARGE, label: '> 1,000 USDT' }
];

export const KIND_OPTIONS: DimOption[] = [
  { id: CommissionKind.PROCESSED, label: 'Đã xử lý' },
  { id: CommissionKind.CLAWBACK, label: 'Thu hồi' }
];

// Static splits per tenant
export const TENANT_SHARES: Record<
  string,
  { symbol: ShareTable; account: ShareTable; tier: ShareTable }
> = {
  exness: {
    symbol: { XAUUSD: 0.56, EURUSD: 0.17, GBPUSD: 0.1, USTEC: 0.07, BTCUSD: 0.05, USDJPY: 0.05 },
    account: { standard: 0.48, pro: 0.27, raw: 0.17, zero: 0.08 },
    tier: { f1: 0.44, f2: 0.37, f3: 0.19 }
  },
  sanb: {
    symbol: { XAUUSD: 0.37, EURUSD: 0.17, GBPUSD: 0.17, USTEC: 0.12, BTCUSD: 0.1, USDJPY: 0.07 },
    account: { standard: 0.6, pro: 0.3, raw: 0.1, zero: 0 },
    tier: { f1: 0.52, f2: 0.34, f3: 0.14 }
  },
  sanc: {
    symbol: { XAUUSD: 1 },
    account: { standard: 1 },
    tier: { f1: 1 }
  }
};

// Large withdrawals are few but carry most of the amount
export const WD_COUNT_SHARES: ShareTable = { [WdSize.SMALL]: 0.84, [WdSize.LARGE]: 0.16 };
export const WD_AMOUNT_SHARES: ShareTable = { [WdSize.SMALL]: 0.38, [WdSize.LARGE]: 0.62 };

// Share of withdrawals finished under 5 minutes, per tenant
export const FAST_WITHDRAWAL_RATIO: Record<string, number> = {
  exness: 0.969,
  sanb: 0.988,
  sanc: 1
};

export const TENANT_SHORT: Record<string, string> = {
  exness: 'Exness',
  sanb: '[Sàn B]',
  sanc: '[Sàn C]'
};
