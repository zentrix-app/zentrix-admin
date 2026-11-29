// Design sample enrichment: names, tiers and chain-watcher details the withdrawal DTO lacks
import { ChainState, UserTier, WithdrawalChainSample, WithdrawalUserSample } from '../types';

export const USER_SAMPLES: Record<string, WithdrawalUserSample> = {
  'tu-yen': { name: 'Võ Hoàng Yến', initials: 'VY', tone: 1, tier: UserTier.F1 },
  'tu-ha': { name: 'Đặng Thu Hà', initials: 'TH', tone: 4, tier: UserTier.F2 },
  'tu-khoa': { name: 'Lê Minh Khoa', initials: 'MK', tone: 2, tier: UserTier.F1 },
  'tu-lan': { name: 'Phạm Ngọc Lan', initials: 'NL', tone: 3, tier: UserTier.F2 },
  'tu-phuc': { name: 'Trần Gia Phúc', initials: 'GP', tone: 5, tier: UserTier.F2 },
  'tu-minh': { name: 'Nguyễn Văn Minh', initials: 'MN', tone: 2, tier: UserTier.F1 },
  'tu-bao': { name: 'Hồ Quốc Bảo', initials: 'QB', tone: 4, tier: UserTier.F2 },
  'tu-an': { name: 'Bùi Thanh An', initials: 'TA', tone: 3, tier: UserTier.F2 }
};

export const CHAIN_SAMPLES: Record<string, WithdrawalChainSample> = {
  'wd-8812': { state: ChainState.NOT_FOUND, checkCount: 14, lastCheckMinAgo: 13, nonce: 412 },
  'wd-8790': {
    state: ChainState.PENDING,
    confirmations: 0,
    checkCount: 17,
    lastCheckMinAgo: 2,
    nonce: 409
  },
  'wd-8824': { state: ChainState.PENDING, confirmations: 4, nonce: 418 },
  'wd-8823': { state: ChainState.PENDING, confirmations: 9, nonce: 417 },
  'wd-8821': { state: ChainState.PENDING, confirmations: 12, nonce: 415 },
  'wd-8818': { state: ChainState.PENDING, confirmations: 14, nonce: 414 }
};
