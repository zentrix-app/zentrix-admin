import type { ZTone } from '@/components/zentrix/primitives';
import { VaultEventType, VaultRole } from './api/types';

export const VAULT_ASSET = 'USDT';
export const ZERO_ADDRESS = '0x0000000000000000000000000000000000000000';
export const PAGE_EYEBROW = 'ZentrixRebateVault · đọc trực tiếp từ chain, tự làm mới mỗi 30 giây';
// Below this a relayer or pauser may not afford its next transaction
export const LOW_GAS_BNB = 0.001;
// Highlight the daily figure once less than this share of the limit is left
export const LOW_DAILY_SHARE = 0.2;

export const ROLE_LABEL: Record<VaultRole, string> = {
  [VaultRole.ADMIN]: 'Admin',
  [VaultRole.RELAYER]: 'Relayer',
  [VaultRole.PAUSER]: 'Pauser',
  [VaultRole.FUNDER]: 'Funder'
};

export const ROLE_TONE: Record<VaultRole, ZTone> = {
  [VaultRole.ADMIN]: 'down',
  [VaultRole.RELAYER]: 'pri',
  [VaultRole.PAUSER]: 'warn',
  [VaultRole.FUNDER]: 'info'
};

export const EVENT_LABEL: Record<VaultEventType, string> = {
  [VaultEventType.PAID_OUT]: 'Chi trả',
  [VaultEventType.FUNDED]: 'Nạp quỹ',
  [VaultEventType.FEES_WITHDRAWN]: 'Rút phí',
  [VaultEventType.TREASURY_WITHDRAWN]: 'Rút treasury',
  [VaultEventType.EXCESS_RESCUED]: 'Thu hồi dư',
  [VaultEventType.FEE_RECIPIENTS_CHANGED]: 'Đổi ví nhận phí',
  [VaultEventType.PAYOUT_LIMITS_CHANGED]: 'Đổi hạn mức',
  [VaultEventType.ROLE_GRANTED]: 'Cấp quyền',
  [VaultEventType.ROLE_REVOKED]: 'Gỡ quyền',
  [VaultEventType.ADMIN_TRANSFER_STARTED]: 'Bắt đầu chuyển admin',
  [VaultEventType.ADMIN_TRANSFER_CANCELLED]: 'Huỷ chuyển admin',
  [VaultEventType.ADMIN_TRANSFERRED]: 'Đã chuyển admin',
  [VaultEventType.PAUSED_STATE_CHANGED]: 'Tạm dừng / mở lại'
};

// Money leaving the vault or control changing is red; routine flow is neutral
export const EVENT_TONE: Record<VaultEventType, ZTone> = {
  [VaultEventType.PAID_OUT]: 'up',
  [VaultEventType.FUNDED]: 'info',
  [VaultEventType.FEES_WITHDRAWN]: 'neu',
  [VaultEventType.TREASURY_WITHDRAWN]: 'down',
  [VaultEventType.EXCESS_RESCUED]: 'warn',
  [VaultEventType.FEE_RECIPIENTS_CHANGED]: 'warn',
  [VaultEventType.PAYOUT_LIMITS_CHANGED]: 'warn',
  [VaultEventType.ROLE_GRANTED]: 'down',
  [VaultEventType.ROLE_REVOKED]: 'warn',
  [VaultEventType.ADMIN_TRANSFER_STARTED]: 'down',
  [VaultEventType.ADMIN_TRANSFER_CANCELLED]: 'warn',
  [VaultEventType.ADMIN_TRANSFERRED]: 'down',
  [VaultEventType.PAUSED_STATE_CHANGED]: 'down'
};
