'use client';

import { Icons } from '@/components/icons';
import { ZButton } from '@/components/zentrix/primitives';
import { Capability } from '@/features/team/capabilities';
import { useCurrentAdmin } from '@/features/team/hooks/use-current-admin';
import { formatDecimal } from '@/lib/decimal';
import { useOperatorApprovalMax } from '../api/queries';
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
  const { admin, can, isLoading } = useCurrentAdmin();
  const approvalMax = useOperatorApprovalMax();
  if (admin && !can(Capability.SETTLE_WITHDRAWAL)) return null;
  if (!view.approvable && !view.settleable) {
    return <div className='text-z-muted text-[11px]'>{READ_ONLY_NOTE}</div>;
  }
  const copy = view.approvable ? APPROVAL_COPY : REVIEW_COPY;
  const allowed = can(Capability.SETTLE_WITHDRAWAL, view.tenantId);
  const aboveLimit =
    view.approvable && approvalMax !== undefined && view.amount > Number(approvalMax);
  const denied = admin
    ? 'Tài khoản của bạn không có quyền trên sàn này.'
    : 'Chưa đọc được quyền của tài khoản nên thao tác đang tắt. Hãy tải lại trang.';
  return (
    <>
      <ZButton
        className='w-full'
        disabled={!allowed || aboveLimit}
        onClick={() => onAction(copy.confirm.dialog)}
      >
        <Icons.zCheck /> {copy.confirm.label}
      </ZButton>
      <ZButton
        className={DANGER_CLASS}
        disabled={!allowed}
        onClick={() => onAction(copy.cancel.dialog)}
      >
        {copy.cancel.label}
      </ZButton>
      {allowed && aboveLimit && (
        <div className='text-z-warn-text text-[12px] font-semibold'>
          Bạn duyệt được tối đa {formatDecimal(approvalMax)} USDT mỗi lệnh. Lệnh này cần quản trị
          cấp cao duyệt.
        </div>
      )}
      <div className='text-z-muted text-[11px]'>{allowed || isLoading ? copy.note : denied}</div>
    </>
  );
}
