import { Measure } from './types';

// Totals over the last 30 days and the change vs the 30 days before (canvas figures)
export interface SeriesAnchor {
  current: number;
  delta: number;
}

export type DailyMeasure = Exclude<Measure, Measure.MEMBER_TOTAL>;

export const TENANT_ANCHORS: Record<string, Record<DailyMeasure, SeriesAnchor>> = {
  exness: {
    [Measure.COMMISSION]: { current: 44310.75, delta: 0.091 },
    [Measure.CLAWBACK]: { current: 842.1, delta: 0.03 },
    [Measure.LOT]: { current: 5538.4, delta: 0.051 },
    [Measure.TRADES]: { current: 15372, delta: 0.037 },
    [Measure.NEW_MEMBERS]: { current: 31, delta: 31 / 33 - 1 },
    [Measure.WD_COUNT]: { current: 168, delta: 0.022 },
    [Measure.WD_AMOUNT]: { current: 52400, delta: 0.022 }
  },
  sanb: {
    // Keeps the platform total at +8.4% while Exness grows 9.1%
    [Measure.COMMISSION]: { current: 8107.45, delta: 8107.45 / 7741.47 - 1 },
    [Measure.CLAWBACK]: { current: 150, delta: 0.03 },
    [Measure.LOT]: { current: 1013.9, delta: 0.051 },
    [Measure.TRADES]: { current: 2832, delta: 0.037 },
    [Measure.NEW_MEMBERS]: { current: 10, delta: 10 / 11 - 1 },
    [Measure.WD_COUNT]: { current: 44, delta: 0.022 },
    [Measure.WD_AMOUNT]: { current: 9480, delta: 0.022 }
  }
};

// Decimal places kept in the stored series
export const MEASURE_DIGITS: Record<DailyMeasure, number> = {
  [Measure.COMMISSION]: 2,
  [Measure.CLAWBACK]: 2,
  [Measure.LOT]: 2,
  [Measure.TRADES]: 0,
  [Measure.NEW_MEMBERS]: 0,
  [Measure.WD_COUNT]: 0,
  [Measure.WD_AMOUNT]: 2
};

// Weekend activity relative to weekdays (FX closes; crypto and signups keep going)
export const WEEKEND_FACTOR: Record<DailyMeasure, number> = {
  [Measure.COMMISSION]: 0.45,
  [Measure.CLAWBACK]: 0.5,
  [Measure.LOT]: 0.45,
  [Measure.TRADES]: 0.45,
  [Measure.NEW_MEMBERS]: 0.8,
  [Measure.WD_COUNT]: 0.7,
  [Measure.WD_AMOUNT]: 0.7
};

export const DAILY_MEASURES = Object.keys(MEASURE_DIGITS) as DailyMeasure[];
