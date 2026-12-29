import { CommissionKind, type DimOption, Tier, WdSize } from './types';

export const TIER_OPTIONS: DimOption[] = [
  { id: Tier.F0, label: 'F0 tổng đại lý' },
  { id: Tier.F1, label: 'F1' },
  { id: Tier.F2, label: 'F2' },
  { id: Tier.NONE, label: 'Tài khoản chưa có chủ' }
];

export const wdSizeOptions = (threshold: number): DimOption[] => [
  { id: WdSize.SMALL, label: `≤ ${threshold.toLocaleString('en-US')} USDT` },
  { id: WdSize.LARGE, label: `> ${threshold.toLocaleString('en-US')} USDT` }
];

export const KIND_OPTIONS: DimOption[] = [
  { id: CommissionKind.PROCESSED, label: 'Trước thu hồi' },
  { id: CommissionKind.CLAWBACK, label: 'Thu hồi' }
];
