import type { ZTone } from '@/components/zentrix/primitives';
import { apiErrorMessage } from '@/lib/api-error';
import { isConflict } from '@/lib/services/base.service';
import { KycDocumentKind, KycStatus } from './api/types';

export const KYC_STATUS_META: Record<KycStatus, { label: string; tone: ZTone }> = {
  [KycStatus.PENDING]: { label: 'Chờ duyệt', tone: 'warn' },
  [KycStatus.APPROVED]: { label: 'Đã duyệt', tone: 'up' },
  [KycStatus.REJECTED]: { label: 'Từ chối', tone: 'down' }
};

export const EMPTY_COPY: Record<KycStatus, string> = {
  [KycStatus.PENDING]: 'Không có hồ sơ nào chờ duyệt.',
  [KycStatus.APPROVED]: 'Chưa có hồ sơ nào được duyệt.',
  [KycStatus.REJECTED]: 'Chưa có hồ sơ nào bị từ chối.'
};

export const DOCUMENT_LABEL: Record<KycDocumentKind, string> = {
  [KycDocumentKind.ID_FRONT]: 'Mặt trước giấy tờ',
  [KycDocumentKind.ID_BACK]: 'Mặt sau giấy tờ',
  [KycDocumentKind.SELFIE]: 'Ảnh chân dung'
};

const ID_TYPE_LABEL = new Map<string, string>([
  ['NATIONAL_ID', 'Căn cước'],
  ['PASSPORT', 'Hộ chiếu'],
  ['DRIVER_LICENSE', 'Bằng lái xe']
]);

export const idTypeLabel = (type: string): string => ID_TYPE_LABEL.get(type) ?? type;

const regions = new Intl.DisplayNames(['vi'], { type: 'region' });

export const countryLabel = (iso2: string): string =>
  /^[A-Z]{2}$/.test(iso2) ? (regions.of(iso2) ?? iso2) : iso2;

export const kycErrorText = (err: unknown, fallback: string): string =>
  isConflict(err)
    ? `${fallback}: thành viên vừa nộp lại hoặc người khác vừa xử lý hồ sơ này. Đã tải lại, hãy kiểm tra hồ sơ mới`
    : apiErrorMessage(err, fallback);
