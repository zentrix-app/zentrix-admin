import type { Icons } from '@/components/icons';
import { ZRange } from '@/components/zentrix/range-select';

// Built-in dashboard views listed in the sidebar; they work on any tenant set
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
  range: ZRange;
  icon: keyof typeof Icons;
}

export const SAVED_VIEW_PARAM = 'view';

export const SAVED_VIEWS: SavedView[] = [
  { id: SavedViewId.ALL, label: 'Tất cả sàn', range: ZRange.DAYS_30, icon: 'zLayers' },
  {
    id: SavedViewId.LARGE_WITHDRAWALS,
    label: 'Rút > 1,000 USDT',
    range: ZRange.DAYS_7,
    icon: 'zWallet'
  },
  { id: SavedViewId.CLAWBACK, label: 'Thu hồi', range: ZRange.DAYS_7, icon: 'zUndo' },
  { id: SavedViewId.NEW_F1, label: 'F1 mới', range: ZRange.DAYS_30, icon: 'zUserPlus' },
  {
    id: SavedViewId.UNOWNED,
    label: 'Lệnh chưa có chủ',
    range: ZRange.DAYS_30,
    icon: 'zLayers'
  }
];

// Short range tag shown at the end of a saved view row ("30n")
export const RANGE_SHORT: Record<ZRange, string> = {
  [ZRange.DAYS_7]: '7n',
  [ZRange.DAYS_30]: '30n',
  [ZRange.DAYS_90]: '90n',
  [ZRange.MONTHS_6]: '6th',
  [ZRange.MONTHS_12]: '12th'
};

export const savedViewHref = (id: SavedViewId): string =>
  id === SavedViewId.ALL ? '/' : `/?${SAVED_VIEW_PARAM}=${id}`;
