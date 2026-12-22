import { VaultRole, type VaultSnapshotDto } from '../api/types';
import { LOW_GAS_BNB, ROLE_LABEL, ZERO_ADDRESS } from '../constants';

export enum VaultWarningLevel {
  CRITICAL = 'critical',
  WARN = 'warn'
}

export interface VaultWarning {
  key: string;
  level: VaultWarningLevel;
  message: string;
}

// Roles whose wallet signs routine transactions and so needs gas
const GAS_ROLES = [VaultRole.RELAYER, VaultRole.PAUSER];
// An admin key that also signs payouts sits on a server and can drain the vault
const ROLES_UNSAFE_FOR_ADMIN = [VaultRole.RELAYER, VaultRole.PAUSER];

// Things an operator must act on, most severe first
export function buildVaultWarnings(v: VaultSnapshotDto): VaultWarning[] {
  const out: VaultWarning[] = [];
  if (v.paused) {
    out.push({
      key: 'paused',
      level: VaultWarningLevel.CRITICAL,
      message:
        'Vault đang TẠM DỪNG: mọi lệnh chi bị chặn. Xem log zentrix-vault-watchdog để biết lý do; chỉ ví admin mới mở lại được (unpause).'
    });
  }
  if (v.pendingAdmin.toLowerCase() !== ZERO_ADDRESS) {
    out.push({
      key: 'pending-admin',
      level: VaultWarningLevel.CRITICAL,
      message: `Đang có lệnh chuyển quyền admin sang ${v.pendingAdmin}. Nếu không phải do đội vận hành, huỷ ngay.`
    });
  }
  for (const a of v.accounts) {
    const extra = a.roles.includes(VaultRole.ADMIN)
      ? a.roles.filter((r) => ROLES_UNSAFE_FOR_ADMIN.includes(r))
      : [];
    if (extra.length > 0) {
      out.push({
        key: `admin-mixed-${a.address}`,
        level: VaultWarningLevel.WARN,
        message: `${a.label} giữ quyền admin kèm ${extra.map((r) => ROLE_LABEL[r]).join(', ')}; nên gỡ để khoá admin không phải nằm trên server.`
      });
    }
    if (a.roles.some((r) => GAS_ROLES.includes(r)) && Number(a.gasBnb) < LOW_GAS_BNB) {
      out.push({
        key: `gas-${a.address}`,
        level: VaultWarningLevel.WARN,
        message: `${a.label} còn ${a.gasBnb} BNB, không đủ gas cho giao dịch tiếp theo.`
      });
    }
  }
  return out;
}
