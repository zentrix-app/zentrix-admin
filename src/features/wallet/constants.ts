import type { ZTone } from '@/components/zentrix/primitives';
import { LedgerType, WalletAccountStatus } from './api/types';

export const WALLET_STATUS_META: Record<WalletAccountStatus, { tone: ZTone; label: string }> = {
  [WalletAccountStatus.ACTIVE]: { tone: 'up', label: 'Hoạt động' },
  [WalletAccountStatus.FROZEN]: { tone: 'down', label: 'Đang khóa' }
};

const LEDGER_LABEL: Record<LedgerType, string> = {
  [LedgerType.COMMISSION]: 'Hoa hồng',
  [LedgerType.CLAWBACK]: 'Thu hồi hoa hồng',
  [LedgerType.WITHDRAW_HOLD]: 'Giữ tiền rút',
  [LedgerType.WITHDRAW_SUCCESS]: 'Rút thành công',
  [LedgerType.WITHDRAW_REFUND]: 'Hoàn tiền rút',
  [LedgerType.ADJUSTMENT]: 'Quản trị điều chỉnh'
};

const LABEL_BY_TYPE = new Map<string, string>(Object.entries(LEDGER_LABEL));

// A type the UI does not know yet is shown as the backend sent it
export const ledgerLabel = (type: string): string => LABEL_BY_TYPE.get(type) ?? type;
