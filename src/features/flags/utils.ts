import { FeatureFlagDto, FlagOverride, FlagType } from './api/types';
import { ROLLOUT_MAX } from './constants';

// Stable 0..99 bucket so a tenant keeps its rollout slot as % grows
export function rolloutBucket(flagKey: string, tenantCode: string): number {
  let hash = 0;
  for (const ch of `${flagKey}:${tenantCode}`) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
  return hash % ROLLOUT_MAX;
}

// Value a tenant gets before any override
export function flagDefault(
  flag: FeatureFlagDto,
  tenantCode: string,
  planIncludes: boolean
): boolean {
  if (!flag.enabled) return false;
  if (flag.type === FlagType.PLAN) return planIncludes;
  if (flag.type === FlagType.RELEASE) {
    return rolloutBucket(flag.key, tenantCode) < (flag.rolloutPct ?? ROLLOUT_MAX);
  }
  return true;
}

const OVERRIDE_VALUE: Record<Exclude<FlagOverride, FlagOverride.DEFAULT>, boolean> = {
  [FlagOverride.ON]: true,
  [FlagOverride.OFF]: false
};

export function flagEffective(override: FlagOverride, defaultValue: boolean): boolean {
  return override === FlagOverride.DEFAULT ? defaultValue : OVERRIDE_VALUE[override];
}

export function overrideOf(flag: FeatureFlagDto, tenantCode: string): FlagOverride {
  return flag.overrides[tenantCode] ?? FlagOverride.DEFAULT;
}

// Returns a new overrides map; DEFAULT removes the entry
export function withOverride(
  overrides: Record<string, FlagOverride>,
  tenantCode: string,
  value: FlagOverride
): Record<string, FlagOverride> {
  const next = { ...overrides };
  if (value === FlagOverride.DEFAULT) delete next[tenantCode];
  else next[tenantCode] = value;
  return next;
}

export function overrideCount(flag: FeatureFlagDto): number {
  return Object.keys(flag.overrides).length;
}

// ISO-like local timestamp (YYYY-MM-DDTHH:mm:ss) for session edits
const pad = (n: number) => String(n).padStart(2, '0');

export function localIsoNow(): string {
  const d = new Date();
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

// "2026-11-28T14:42:00" -> "28/11/2026 14:42" without timezone shifts
export function formatFlagTime(iso: string): string {
  const [date, time = ''] = iso.split('T');
  const [y, m, d] = date.split('-');
  return `${d}/${m}/${y} ${time.slice(0, 5)}`.trim();
}
