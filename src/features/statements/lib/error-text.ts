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
