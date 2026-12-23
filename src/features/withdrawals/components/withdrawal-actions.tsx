'use client';

import { Icons } from '@/components/icons';
import { ZButton } from '@/components/zentrix/primitives';
import { useCurrentAdmin } from '@/features/team/hooks/use-current-admin';
import { SettleDialog } from '../hooks/use-row-selection';
import type { WithdrawalView } from '../types';

const DANGER_CLASS = 'text-z-down-text border-z-down-soft hover:text-z-down-text w-full';

interface ActionCopy {
  confirm: { label: string; dialog: SettleDialog };
  cancel: { label: string; dialog: SettleDialog };
  note: string;
}

const APPROVAL_COPY: ActionCopy = {
  confirm: { label: 'Duyệt và gửi đi…', dialog: SettleDialog.APPROVE },
  cancel: { label: 'Từ chối…', dialog: SettleDialog.REJECT },
  note: 'Lệnh chưa từng gửi lên chain. Từ chối sẽ hoàn tiền ngay cho người rút.'
};

const REVIEW_COPY: ActionCopy = {
  confirm: { label: 'Xác nhận thành công…', dialog: SettleDialog.CONFIRM },
  cancel: { label: 'Hoàn tiền…', dialog: SettleDialog.REFUND },
  note: 'Lệnh này có thể đã lên chain. Kiểm tra trên BscScan trước khi hoàn tiền để tránh trả hai lần.'
};

const READ_ONLY_NOTE =
  'Lệnh này không cần thao tác. Chỉ lệnh Chờ duyệt và Cần xem xét mới xử lý thủ công.';

interface WithdrawalActionsProps {
  view: WithdrawalView;
  onAction: (dialog: SettleDialog) => void;
}

// Buttons depend on the status: approve/reject before sending, confirm/refund after
export function WithdrawalActions({ view, onAction }: WithdrawalActionsProps) {
  const { admin, canAccessTenant, isLoading } = useCurrentAdmin();
  if (!view.approvable && !view.settleable) {
    return <div className='text-z-muted text-[11px]'>{READ_ONLY_NOTE}</div>;
  }
  const copy = view.approvable ? APPROVAL_COPY : REVIEW_COPY;
  const allowed = canAccessTenant(view.tenantId);
  const denied = admin
    ? 'Tài khoản của bạn không có quyền trên sàn này.'
    : 'Chưa đọc được quyền của tài khoản nên thao tác đang tắt. Hãy tải lại trang.';
  return (
    <>
      <ZButton className='w-full' disabled={!allowed} onClick={() => onAction(copy.confirm.dialog)}>
        <Icons.zCheck /> {copy.confirm.label}
      </ZButton>
      <ZButton
        className={DANGER_CLASS}
        disabled={!allowed}
        onClick={() => onAction(copy.cancel.dialog)}
      >
        {copy.cancel.label}
      </ZButton>
      <div className='text-z-muted text-[11px]'>{allowed || isLoading ? copy.note : denied}</div>
    </>
  );
}
