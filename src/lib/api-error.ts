import { ApiError } from '@/lib/services/base.service';

const STATUS_MESSAGE: Record<number, string> = {
  401: 'Phiên đăng nhập đã hết hạn, hãy đăng nhập lại',
  403: 'Bạn không có quyền làm việc này',
  404: 'Không tìm thấy dữ liệu, có thể đã bị xoá',
  429: 'Thao tác quá nhanh, hãy thử lại sau ít phút',
  502: 'Không kết nối được máy chủ',
  503: 'Máy chủ tạm thời không phục vụ'
};

// Statuses whose backend text explains what to fix, so it is shown next to our own wording
const DETAILED = new Set([400, 409, 422]);

// Vietnamese text for a failed API call; overrides win per status
export function apiErrorMessage(
  err: unknown,
  fallback: string,
  overrides: Partial<Record<number, string>> = {}
): string {
  if (!(err instanceof ApiError)) return fallback;
  const known = overrides[err.statusCode];
  if (known) return known;
  if (DETAILED.has(err.statusCode)) return `${fallback}: ${err.message}`;
  return STATUS_MESSAGE[err.statusCode] ?? fallback;
}

// Same, for an API that names its refusals with stable codes; other failures keep the wording per status
export const codedErrorText =
  (reasons: ReadonlyMap<string, string>) =>
  (err: unknown, fallback: string, overrides?: Partial<Record<number, string>>): string => {
    const reason = err instanceof ApiError && err.code ? reasons.get(err.code) : undefined;
    return reason ? `${fallback}: ${reason}` : apiErrorMessage(err, fallback, overrides);
  };
