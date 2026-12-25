import { memberErrorText } from '@/features/members/lib/member-error';
import { apiErrorMessage } from '@/lib/api-error';
import { F0_SUPER_ADMIN_ONLY } from '../constants';

const NOT_MEMBER_TEXT =
  'Người này chưa là thành viên của sàn. Họ cần đăng nhập Zentrix qua sàn ít nhất một lần, sau đó bạn mới gán F0 được.';

export const replaceF0ErrorText = (err: unknown): string =>
  memberErrorText(err, 'Chưa thay được F0', {
    403: 'Chỉ quản trị cấp cao được thay F0',
    404: NOT_MEMBER_TEXT
  });

export const f0ErrorText = (err: unknown): string =>
  apiErrorMessage(err, 'Không gán được F0', {
    403: F0_SUPER_ADMIN_ONLY,
    404: NOT_MEMBER_TEXT
  });
