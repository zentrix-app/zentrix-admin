import { ZTrend, type ZDeltaValue } from '@/components/zentrix/primitives';
import { type Measure } from '@/features/analytics/api/types';
import { measureDigits } from '@/features/analytics/lib/engine';
import { formatAmount } from '@/lib/format-number';

export const EMPTY = '—';
const THOUSAND = 1000;
const MILLION = 1_000_000;
const PERCENT = 100;

export const formatMeasure = (value: number, measure: Measure): string =>
  formatAmount(value, measureDigits(measure));

// Compact axis ticks: 600, 1.2k, 2.4M
export function formatAxis(value: number): string {
  if (value >= MILLION) return `${Number((value / MILLION).toFixed(1))}M`;
  if (value >= THOUSAND) return `${Number((value / THOUSAND).toFixed(1))}k`;
  return String(Math.round(value));
}

export const shareLabel = (value: number, total: number): string =>
  total > 0 && value > 0 ? `${Math.round((value / total) * PERCENT)}%` : EMPTY;

export const pctChange = (current: number, previous: number): number | null =>
  previous > 0 ? ((current - previous) / previous) * PERCENT : null;

// "▲ 8.4% tăng so với kỳ trước"; `upIsGood` flips the colour for costs like clawbacks
export function buildDelta(current: number, previous: number, upIsGood = true): ZDeltaValue {
  const pct = pctChange(current, previous);
  if (pct === null) {
    return { label: EMPTY, trend: ZTrend.FLAT, positive: true, hint: 'chưa có kỳ trước' };
  }
  const rounded = Math.abs(pct).toFixed(1);
  if (rounded === '0.0') {
    return { label: '0.0%', trend: ZTrend.FLAT, positive: true, hint: 'không đổi so với kỳ trước' };
  }
  const up = pct > 0;
  return {
    label: `${rounded}%`,
    trend: up ? ZTrend.UP : ZTrend.DOWN,
    positive: up === upIsGood,
    hint: `${up ? 'tăng' : 'giảm'} so với kỳ trước`
  };
}

// "+17.5%" / "−3.2%"
export function formatPct(pct: number | null): string {
  if (pct === null) return EMPTY;
  const abs = Math.abs(pct).toFixed(1);
  return pct >= 0 ? `+${abs}%` : `−${abs}%`;
}
