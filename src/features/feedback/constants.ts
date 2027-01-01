import { FeedbackKind, PickedElementType, type FeedbackDraft } from './api/types';

export const MESSAGE_MAX = 2000;
export const PAGE_PATH_MAX = 512;
export const SELECTOR_MAX = 1000;

export const EMPTY_DRAFT: FeedbackDraft = { kind: FeedbackKind.BUG, message: '' };

export const KIND_OPTIONS = [
  { value: FeedbackKind.BUG, label: 'Báo lỗi' },
  { value: FeedbackKind.IDEA, label: 'Đề xuất' }
];

export const MESSAGE_PLACEHOLDER: Record<FeedbackKind, string> = {
  [FeedbackKind.BUG]: 'Bạn đã làm gì? Kết quả ra sao? Bạn mong đợi điều gì?',
  [FeedbackKind.IDEA]: 'Bạn đang muốn làm việc gì mà chưa thuận tiện?'
};

export const ELEMENT_TYPE_LABEL: Record<PickedElementType, string> = {
  [PickedElementType.TAB]: 'Tab',
  [PickedElementType.FIELD]: 'Ô nhập',
  [PickedElementType.BUTTON]: 'Nút',
  [PickedElementType.LINK]: 'Liên kết',
  [PickedElementType.CELL]: 'Ô trong bảng',
  [PickedElementType.HEADING]: 'Tiêu đề',
  [PickedElementType.SECTION]: 'Khu vực',
  [PickedElementType.OTHER]: 'Phần tử'
};
