import type { ZTone } from '@/components/zentrix/primitives';
import { DEFAULT_SYMBOL, PlatformLedgerType } from './api/types';
import { RateSource } from './lib/rates';

export const MONEY_UNIT = 'USD';
export const DEFAULT_LABEL = 'Mặc định';
export const WALLET_EYEBROW = 'Phí theo lot của mọi sàn · giờ Việt Nam';

export const symbolLabel = (symbol: string): string =>
  symbol === DEFAULT_SYMBOL ? DEFAULT_LABEL : symbol;

export const RATE_SOURCE_META: Record<RateSource, { label: string; tone: ZTone }> = {
  [RateSource.OWN]: { label: 'Mức riêng', tone: 'pri' },
  [RateSource.DEFAULT]: { label: 'Dùng mức mặc định', tone: 'neu' },
  [RateSource.NONE]: { label: 'Chưa có phí', tone: 'warn' }
};

export const LEDGER_TYPE_META: Record<PlatformLedgerType, { label: string; tone: ZTone }> = {
  [PlatformLedgerType.FEE]: { label: 'Phí của kỳ', tone: 'up' },
  [PlatformLedgerType.CLAWBACK]: { label: 'Hoàn phí', tone: 'down' },
  [PlatformLedgerType.TRANSFER]: { label: 'Chuyển đi', tone: 'info' },
  [PlatformLedgerType.TRANSFER_VOID]: { label: 'Huỷ lần chuyển', tone: 'neu' }
};

// Rows that belong to a broker; a transfer takes money of every broker at once
export const BROKER_LEDGER_TYPES: readonly PlatformLedgerType[] = [
  PlatformLedgerType.FEE,
  PlatformLedgerType.CLAWBACK
];

const META_BY_TYPE = new Map<string, { label: string; tone: ZTone }>(
  Object.entries(LEDGER_TYPE_META)
);

// A type this version does not know is shown as the backend sent it
export const ledgerTypeMeta = (type: string): { label: string; tone: ZTone } =>
  META_BY_TYPE.get(type) ?? { label: type, tone: 'neu' };
