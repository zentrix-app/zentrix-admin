import { formatDecimal, fromMicro, toMicro, ZERO_MICRO } from '@/lib/decimal';
import {
  DEFAULT_SYMBOL,
  type FeeRateDto,
  type FeeRatesDto,
  type TradedSymbolDto
} from '../api/types';

export const RATE_UNIT = 'USD/lot';
const MICRO_UNIT = BigInt(1_000_000);

// Where the rate of a symbol comes from
export enum RateSource {
  OWN = 'OWN',
  DEFAULT = 'DEFAULT',
  NONE = 'NONE'
}

export interface EffectiveRate {
  source: RateSource;
  // Absent when nothing is charged
  usdPerLot?: string;
}

type Rates = ReadonlyMap<string, Pick<FeeRateDto, 'usdPerLot'>>;

export function effectiveRate(current: Rates, symbol: string): EffectiveRate {
  const own = current.get(symbol);
  if (own) return { source: RateSource.OWN, usdPerLot: own.usdPerLot };
  const fallback = current.get(DEFAULT_SYMBOL);
  return fallback
    ? { source: RateSource.DEFAULT, usdPerLot: fallback.usdPerLot }
    : { source: RateSource.NONE };
}

// What the symbol would pay once its own rate is removed
export function rateAfterRemoval(current: Rates, symbol: string): EffectiveRate {
  const left = new Map(current);
  left.delete(symbol);
  return effectiveRate(left, symbol);
}

export const isZero = (amount: string): boolean => toMicro(amount) === ZERO_MICRO;

export function rateText({ source, usdPerLot }: EffectiveRate): string {
  if (usdPerLot === undefined) return 'Không thu phí';
  const notes = [
    source === RateSource.DEFAULT && 'mức mặc định',
    isZero(usdPerLot) && 'miễn phí'
  ].filter(Boolean);
  return `${formatDecimal(usdPerLot)} ${RATE_UNIT}${notes.length ? ` (${notes.join(', ')})` : ''}`;
}

export interface FeeRow extends EffectiveRate {
  symbol: string;
  // Start of its own rate
  from?: string;
  // Absent when not traded in the last 30 days
  traded?: TradedSymbolDto;
}

// The default first, then traded symbols by lots, then rates of symbols nobody traded lately
export function feeRows({ current, traded }: FeeRatesDto): FeeRow[] {
  const byName = new Map(traded.map((t) => [t.symbol, t]));
  const untraded = [...current.keys()].filter((s) => s !== DEFAULT_SYMBOL && !byName.has(s));
  return [DEFAULT_SYMBOL, ...byName.keys(), ...untraded.toSorted()].map((symbol) => ({
    symbol,
    ...effectiveRate(current, symbol),
    from: current.get(symbol)?.from,
    traded: byName.get(symbol)
  }));
}

// What the broker paid per lot on average, rounded down; undefined without volume
export function averagePerLot({ lots, rebateUsd }: TradedSymbolDto): string | undefined {
  const [volume, paid] = [toMicro(lots), toMicro(rebateUsd)];
  if (volume === null || paid === null || volume <= ZERO_MICRO) return undefined;
  return fromMicro((paid * MICRO_UNIT) / volume);
}

// Traded symbols this rate would apply to and whose average pay it eats up, leaving members nothing
export function symbolsEatenUp(rates: FeeRatesDto, symbol: string, usdPerLot: string): string[] {
  const rate = toMicro(usdPerLot);
  if (rate === null || rate <= ZERO_MICRO) return [];
  const affected = (s: string) =>
    symbol === DEFAULT_SYMBOL ? !rates.current.has(s) : s === symbol;
  return rates.traded
    .filter((t) => {
      const average = toMicro(averagePerLot(t) ?? '');
      return affected(t.symbol) && average !== null && rate >= average;
    })
    .map((t) => t.symbol);
}
