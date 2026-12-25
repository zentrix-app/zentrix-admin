import type { ZTone } from '@/components/zentrix/primitives';
import { DifferenceType, LineKind } from './api/types';

export const PAGE_EYEBROW = 'Sao kê của sàn so với lệnh hệ thống đã ghi nhận · ngày UTC';
export const DATE_PARAM = 'date';

export const DIFFERENCE_META: Record<DifferenceType, { label: string; tone: ZTone }> = {
  [DifferenceType.MISSING]: { label: 'Chưa ghi nhận', tone: 'down' },
  [DifferenceType.MISMATCHED]: { label: 'Lệch số tiền', tone: 'warn' },
  [DifferenceType.EXTRA]: { label: 'Không có trong sao kê', tone: 'info' }
};

export const DIFFERENCE_ORDER: DifferenceType[] = [
  DifferenceType.MISSING,
  DifferenceType.MISMATCHED,
  DifferenceType.EXTRA
];

const KIND_LABEL = new Map<string, string>([
  [LineKind.CLIENT, 'Khách hàng'],
  [LineKind.ACCOUNT, 'Tài khoản MT'],
  [LineKind.TRADE, 'Lệnh'],
  [LineKind.CLAWBACK, 'Thu hồi']
]);

// A kind the UI does not know yet is shown as the backend sent it
export const lineKindLabel = (kind: string): string => KIND_LABEL.get(kind) ?? kind;
