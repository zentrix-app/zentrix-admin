// Seeded daily series; the last two 30-day windows add up exactly to the anchors
import { apportion, sum } from '../lib/apportion';
import { daysBetween, isWeekend } from '../lib/dates';
import { seededRandom } from '../lib/seed';
import { AGENT_SEEDS } from './catalog';
import {
  DAILY_MEASURES,
  type DailyMeasure,
  MEASURE_DIGITS,
  TENANT_ANCHORS,
  WEEKEND_FACTOR
} from './anchors';
import { type DailySeries, Measure } from './types';

export const ANCHOR_WINDOW = 30;
const NOISE_MIN = 0.75;
const NOISE_SPAN = 0.5;
// Agent share wobble amplitude and period range (days)
const WOBBLE = 0.12;
const PERIOD_MIN = 9;
const PERIOD_SPAN = 14;

const round = (value: number, digits: number): number => {
  const scale = 10 ** digits;
  return Math.round(value * scale) / scale;
};

function buildSeries(days: string[], tenant: string, measure: DailyMeasure): number[] {
  const anchor = TENANT_ANCHORS[tenant]?.[measure];
  if (!anchor) return days.map(() => 0);
  const rand = seededRandom(`${tenant}:${measure}`);
  const last = days.length - 1;
  const growth = Math.log(1 + anchor.delta) / ANCHOR_WINDOW;
  const raw = days.map(
    (day, i) =>
      Math.exp(growth * (i - last)) *
      (isWeekend(day) ? WEEKEND_FACTOR[measure] : 1) *
      (NOISE_MIN + rand() * NOISE_SPAN)
  );
  const curFrom = days.length - ANCHOR_WINDOW;
  const prevFrom = curFrom - ANCHOR_WINDOW;
  const digits = MEASURE_DIGITS[measure];
  const fit = (from: number, total: number) => {
    const slice = raw.slice(from, from + ANCHOR_WINDOW);
    const scale = total / (sum(slice) || 1);
    return apportion(
      slice.map((v) => v * scale),
      total,
      digits
    );
  };
  const previousTotal = round(anchor.current / (1 + anchor.delta), digits);
  const prevScale = previousTotal / (sum(raw.slice(prevFrom, curFrom)) || 1);
  return [
    ...raw.slice(0, prevFrom).map((v) => round(v * prevScale, digits)),
    ...fit(prevFrom, previousTotal),
    ...fit(curFrom, anchor.current)
  ];
}

export function buildTenantSeries(days: string[], tenant: string): DailySeries {
  const series = Object.fromEntries(
    DAILY_MEASURES.map((m) => [m, buildSeries(days, tenant, m)])
  ) as Record<DailyMeasure, number[]>;
  return { ...series, [Measure.MEMBER_TOTAL]: [] };
}

// Daily share of each agent within its tenant; agents earn nothing before they join
export function buildAgentShares(days: string[]): Record<string, number[]> {
  const windowStart = days[days.length - ANCHOR_WINDOW];
  const weights = AGENT_SEEDS.map((agent) => {
    const rand = seededRandom(`agent:${agent.id}`);
    const period = PERIOD_MIN + rand() * PERIOD_SPAN;
    const phase = rand() * Math.PI * 2;
    const joined = agent.joinedAt ?? days[0];
    const activeDays = Math.min(ANCHOR_WINDOW, ANCHOR_WINDOW - daysBetween(windowStart, joined));
    const base = agent.anchor / Math.max(1, activeDays);
    return days.map((day, i) =>
      day < joined ? 0 : base * (1 + WOBBLE * Math.sin((i / period) * Math.PI * 2 + phase))
    );
  });
  const totals = new Map<string, number[]>();
  AGENT_SEEDS.forEach((agent, a) => {
    const acc = totals.get(agent.tenant) ?? days.map(() => 0);
    weights[a].forEach((w, i) => (acc[i] += w));
    totals.set(agent.tenant, acc);
  });
  return Object.fromEntries(
    AGENT_SEEDS.map((agent, a) => {
      const acc = totals.get(agent.tenant) ?? [];
      return [agent.id, weights[a].map((w, i) => (acc[i] ? w / acc[i] : 0))];
    })
  );
}
