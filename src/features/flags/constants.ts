import type { ZTone } from '@/components/zentrix/primitives';
import { FlagOverride, FlagType } from './api/types';

export const FLAG_TYPE_META: Record<FlagType, { label: string; tone: ZTone; hint: string }> = {
  [FlagType.RELEASE]: { label: 'Phát hành', tone: 'info', hint: 'Bật dần theo % sàn' },
  [FlagType.OPS]: { label: 'Vận hành', tone: 'warn', hint: 'Công tắc vận hành, bật / tắt ngay' },
  [FlagType.PLAN]: { label: 'Theo gói', tone: 'pri', hint: 'Mở theo tính năng của gói' }
};

export const ALL_TYPES = 'ALL';
export type FlagTypeFilter = FlagType | typeof ALL_TYPES;

export const TYPE_FILTER_OPTIONS: { value: FlagTypeFilter; label: string }[] = [
  { value: ALL_TYPES, label: 'Tất cả' },
  ...Object.values(FlagType).map((t) => ({ value: t, label: FLAG_TYPE_META[t].label }))
];

export const OVERRIDE_LABEL: Record<Exclude<FlagOverride, FlagOverride.DEFAULT>, string> = {
  [FlagOverride.ON]: 'Bật',
  [FlagOverride.OFF]: 'Tắt'
};

export const DEFAULT_LABEL = 'Theo mặc định';
export const PLAN_DEFAULT_LABEL = 'Theo gói';
export const ROLLOUT_STEP = 5;
export const ROLLOUT_MAX = 100;
export const FLAGS_SAMPLE_NOTE =
  'Bản mẫu: thay đổi chỉ giữ trên trình duyệt đến khi tải lại trang, chưa có backend.';
