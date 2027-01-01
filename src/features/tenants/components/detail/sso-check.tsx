import { Icons } from '@/components/icons';
import { ZButton } from '@/components/zentrix/primitives';
import { cn } from '@/lib/utils';
import { SsoCheckResult } from '../../api/connection';

interface ResultMeta {
  className: string;
  text: string;
}

const WARN_CLASS = 'text-z-warn-text';
const DOWN_CLASS = 'text-z-down-text';

const RESULT_META: Record<SsoCheckResult, ResultMeta> = {
  [SsoCheckResult.OK]: {
    className: 'text-z-up-text',
    text: 'Sàn chấp nhận Client ID và secret đang lưu. Phép thử này không biết sàn đã đăng ký callback hay chưa.'
  },
  [SsoCheckResult.UNREACHABLE]: {
    className: DOWN_CLASS,
    text: 'Không kết nối được tới Issuer URL. Kiểm tra địa chỉ hoặc hỏi sàn xem máy chủ SSO có mở ra internet không.'
  },
  [SsoCheckResult.BAD_DISCOVERY]: {
    className: DOWN_CLASS,
    text: 'Issuer URL không có cấu hình OpenID hợp lệ. So lại từng ký tự với sàn, kể cả dấu / ở cuối.'
  },
  [SsoCheckResult.CLIENT_REJECTED]: {
    className: DOWN_CLASS,
    text: 'Sàn từ chối Client ID hoặc Client secret. Nhập lại hai giá trị này.'
  },
  [SsoCheckResult.CLIENT_UNVERIFIED]: {
    className: WARN_CLASS,
    text: 'Issuer URL đúng, nhưng máy chủ SSO không cho biết Client ID và secret có đúng không.'
  }
};

interface SsoCheckProps {
  result?: SsoCheckResult;
  error?: string;
  // Only saved settings can be tested
  ready: boolean;
  dirty: boolean;
  busy: boolean;
  onCheck: () => void;
}

export function SsoCheck({ result, error, ready, dirty, busy, onCheck }: SsoCheckProps) {
  const hint = dirty
    ? 'Lưu thay đổi trước, Zentrix sẽ tự thử với sàn ngay sau đó.'
    : 'Hỏi máy chủ SSO của sàn xem cấu hình đang lưu có dùng được không. Không đăng nhập ai.';
  const meta = !dirty && !busy && result ? RESULT_META[result] : null;
  const failed = !dirty && !busy && error;
  return (
    <div className='border-z-line-soft mt-4 flex flex-wrap items-center justify-between gap-3 border-t pt-4'>
      <p
        role='status'
        className={cn(
          'm-0 min-w-0 flex-1 basis-[240px] text-[12px]',
          failed ? DOWN_CLASS : (meta?.className ?? 'text-z-muted')
        )}
      >
        {failed || (meta?.text ?? hint)}
      </p>
      <ZButton onClick={onCheck} disabled={!ready || dirty || busy}>
        {busy && <Icons.spinner className='size-4 animate-spin' />}
        Thử kết nối
      </ZButton>
    </div>
  );
}
