import { MetricsRange } from './lib/range';

// Built-in overview views offered in its filter popover; they work on any tenant set
export enum SavedViewId {
  ALL = 'all',
  LARGE_WITHDRAWALS = 'large-withdrawals',
  CLAWBACK = 'clawback',
  NEW_F1 = 'new-f1',
  UNOWNED = 'unowned'
}

export interface SavedView {
  id: SavedViewId;
  label: string;
  range: MetricsRange;
}

export const SAVED_VIEW_PARAM = 'view';

export const SAVED_VIEWS: SavedView[] = [
  { id: SavedViewId.ALL, label: 'Mặc định', range: MetricsRange.DAYS_30 },
  { id: SavedViewId.LARGE_WITHDRAWALS, label: 'Rút > 1,000 USDT', range: MetricsRange.DAYS_7 },
  { id: SavedViewId.CLAWBACK, label: 'Thu hồi', range: MetricsRange.DAYS_7 },
  { id: SavedViewId.NEW_F1, label: 'F1 mới', range: MetricsRange.DAYS_30 },
  { id: SavedViewId.UNOWNED, label: 'Lệnh chưa có chủ', range: MetricsRange.DAYS_30 }
];

export const savedViewHref = (id: SavedViewId): string =>
  id === SavedViewId.ALL ? '/' : `/?${SAVED_VIEW_PARAM}=${id}`;
