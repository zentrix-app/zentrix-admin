import { ApiError } from '@/lib/services/base.service';
import { apiErrorMessage } from '@/lib/api-error';

// What operators see most, among the reasons broker-svc and wallet-svc store
const REASON_TEXT: [RegExp, string][] = [
  [/^account is unknown/, 'Sàn chưa khai báo tài khoản MT này'],
  [/^account already belongs to another client/, 'Tài khoản MT này đang thuộc khách hàng khác'],
  [/^account type\/currency differs/, 'Loại hoặc tiền tệ của tài khoản khác với lần sàn báo trước'],
  [/^(rebate_)?currency \S+ does not match/, 'Tiền tệ không khớp với tài khoản'],
  [/^clawback currency differs/, 'Tiền tệ thu hồi khác với lệnh gốc'],
  [/^original trade .*not (found|received)/, 'Không tìm thấy lệnh gốc của khoản thu hồi này'],
  [/^clawback exceeds/, 'Số thu hồi lớn hơn hoa hồng còn lại của lệnh gốc'],
  [/^trader does not belong/, 'Tài khoản này thuộc thành viên của sàn khác'],
  [/^transaction id already used/, 'Mã này đã dùng cho một lệnh khác'],
  [/^original trade waits/, 'Lệnh gốc đang chờ sàn xếp nhánh; khoản thu hồi tự xử lý sau đó'],
  [/^parent tenant user not found/, 'Không tìm thấy tuyến trên của thành viên']
];

// The stored text stays next to ours: it names the exact field to fix
export function ingestReason(reason: string): { text: string; detail?: string } {
  const plain = reason.replace(/^still refused: /, '');
  const known = REASON_TEXT.find(([pattern]) => pattern.test(plain))?.[1];
  return known ? { text: known, detail: plain } : { text: plain };
}

const CONFLICT = 409;
const STILL_REFUSED = 422;

export function ingestErrorText(err: unknown, fallback: string): string {
  if (err instanceof ApiError && err.statusCode === STILL_REFUSED) {
    return `${fallback}: ${ingestReason(err.message).text}`;
  }
  return apiErrorMessage(err, fallback, { [CONFLICT]: 'Dòng này đã được xử lý trước đó' });
}
