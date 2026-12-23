import type { ZTone } from '@/components/zentrix/primitives';
import { AdminRole, AdminStatus, AuditCategory } from './api/types';

export const ROLE_ORDER: AdminRole[] = [AdminRole.SUPER_ADMIN, AdminRole.OPERATOR];

export const ROLE_LABEL: Record<AdminRole, string> = {
  [AdminRole.SUPER_ADMIN]: 'Quản trị cấp cao',
  [AdminRole.OPERATOR]: 'Vận hành'
};

export const ROLE_TONE: Record<AdminRole, ZTone> = {
  [AdminRole.SUPER_ADMIN]: 'pri',
  [AdminRole.OPERATOR]: 'neu'
};

export const ADMIN_STATUS_META: Record<AdminStatus, { label: string; tone: ZTone }> = {
  [AdminStatus.ACTIVE]: { label: 'Đang hoạt động', tone: 'up' },
  [AdminStatus.DISABLED]: { label: 'Đã khoá', tone: 'down' }
};

export enum Access {
  FULL = 'FULL',
  SCOPED = 'SCOPED',
  NONE = 'NONE'
}

export const ACCESS_LABEL: Record<Access, string> = {
  [Access.FULL]: 'Mọi sàn',
  [Access.SCOPED]: 'Sàn được giao',
  [Access.NONE]: 'Không'
};

// Mirrors the Quyền column of backend-go docs/api/admin-operations-api.md
export const CAPABILITIES: { label: string; operator: Access }[] = [
  { label: 'Xem số liệu, thành viên, lệnh rút', operator: Access.SCOPED },
  { label: 'Duyệt, từ chối, xác nhận lệnh rút', operator: Access.SCOPED },
  { label: 'Khoá và mở khoá ví', operator: Access.SCOPED },
  {
    label: 'Xem gói, hoá đơn, mức sử dụng, cờ tính năng',
    operator: Access.SCOPED
  },
  { label: 'Xem nhật ký thao tác của sàn', operator: Access.SCOPED },
  { label: 'Kéo lại sao kê từ nguồn của sàn', operator: Access.SCOPED },
  { label: 'Tải file sao kê lên', operator: Access.NONE },
  { label: 'Điều chỉnh số dư ví', operator: Access.NONE },
  { label: 'Gán tổng đại lý F0 cho sàn', operator: Access.NONE },
  {
    label: 'Thêm sàn, đổi trạng thái và kết nối của sàn',
    operator: Access.NONE
  },
  {
    label: 'Sửa gói, gán gói, lập hoá đơn, ghi nhận tiền',
    operator: Access.NONE
  },
  { label: 'Bật hoặc tắt cờ tính năng', operator: Access.NONE },
  { label: 'Sửa mẫu email, người gửi và xem lịch sử gửi', operator: Access.NONE },
  { label: 'Quản lý tài khoản quản trị', operator: Access.NONE }
];

export const AUDIT_CATEGORY_LABEL: Record<AuditCategory, string> = {
  [AuditCategory.WITHDRAWAL]: 'Lệnh rút',
  [AuditCategory.WALLET]: 'Ví',
  [AuditCategory.STATEMENT]: 'Sao kê',
  [AuditCategory.TENANT]: 'Sàn',
  [AuditCategory.CONNECTION]: 'Kết nối',
  [AuditCategory.TEAM]: 'Nhóm',
  [AuditCategory.BILLING]: 'Gói và hoá đơn',
  [AuditCategory.FLAG]: 'Cờ tính năng',
  [AuditCategory.EMAIL]: 'Email'
};

export const ALL_TENANTS_LABEL = 'Tất cả sàn';
export const NO_TENANTS_LABEL = 'Chưa giao sàn nào';
export const EMPTY_CELL = '—';
export const MIN_PASSWORD_LENGTH = 12;
export const MAX_PASSWORD_BYTES = 72;
