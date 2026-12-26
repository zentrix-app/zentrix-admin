import { apiErrorMessage } from '@/lib/api-error';
import { ApiError } from '@/lib/services/base.service';
import { PULL_FORBIDDEN, UPLOAD_SUPER_ADMIN_ONLY } from '../constants';

const FORBIDDEN = 403;

const textOf = (err: unknown, forbidden: string, fallback: string): string => {
  if (err instanceof ApiError && err.statusCode === FORBIDDEN) return forbidden;
  return err instanceof Error ? err.message : fallback;
};

export const uploadErrorText = (err: unknown): string =>
  textOf(
    err,
    `${UPLOAD_SUPER_ADMIN_ONLY}. Bạn vẫn kéo lại được sao kê từ nguồn của sàn.`,
    'Tải sao kê thất bại'
  );

export const pullErrorText = (err: unknown): string =>
  textOf(err, PULL_FORBIDDEN, 'Kéo lại sao kê thất bại');

// Stable refusal codes broker-svc sends as the message of a refused submission
const SUBMIT_REASON = new Map<string, string>([
  ['submission_already_pending', 'Sao kê của ngày này đang chờ duyệt, chưa gửi bản khác được'],
  [
    'too_many_pending_submissions',
    'Sàn đang có 10 sao kê chờ duyệt. Hãy đợi Zentrix duyệt bớt rồi gửi tiếp'
  ],
  ['statement_date_too_old', 'Ngày sao kê đã quá 90 ngày nên không gửi được, hãy liên hệ Zentrix']
]);

export const submitErrorText = (err: unknown): string =>
  (err instanceof ApiError && SUBMIT_REASON.get(err.message)) ||
  apiErrorMessage(err, 'Chưa gửi được sao kê', {
    404: 'Sàn này chưa được kết nối, hãy liên hệ Zentrix'
  });

export const reviewErrorText = (err: unknown, fallback: string): string =>
  apiErrorMessage(err, fallback, { 409: 'Sao kê này đã được người khác xử lý' });
