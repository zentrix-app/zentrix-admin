import type { ZTone } from '@/components/zentrix/primitives';
import { AuditCategory, Permission, TeamRole } from './api/types';

export const ROLE_ORDER: TeamRole[] = [
  TeamRole.OWNER,
  TeamRole.OPERATIONS,
  TeamRole.ACCOUNTING,
  TeamRole.SUPPORT
];

export const ROLE_LABEL: Record<TeamRole, string> = {
  [TeamRole.OWNER]: 'Chủ sở hữu',
  [TeamRole.OPERATIONS]: 'Vận hành',
  [TeamRole.ACCOUNTING]: 'Kế toán',
  [TeamRole.SUPPORT]: 'Hỗ trợ'
};

export const ROLE_TONE: Record<TeamRole, ZTone> = {
  [TeamRole.OWNER]: 'pri',
  [TeamRole.OPERATIONS]: 'neu',
  [TeamRole.ACCOUNTING]: 'neu',
  [TeamRole.SUPPORT]: 'neu'
};

export const PERMISSION_ORDER: Permission[] = [
  Permission.VIEW_DATA,
  Permission.APPROVE_WITHDRAWAL,
  Permission.MANAGE_STATEMENTS,
  Permission.EDIT_CONNECTION,
  Permission.ADD_TENANT,
  Permission.MANAGE_TEAM
];

export const PERMISSION_LABEL: Record<Permission, string> = {
  [Permission.VIEW_DATA]: 'Xem dữ liệu đại lý & lệnh',
  [Permission.APPROVE_WITHDRAWAL]: 'Duyệt lệnh rút / hoàn tiền',
  [Permission.MANAGE_STATEMENTS]: 'Kéo lại & tải sao kê',
  [Permission.EDIT_CONNECTION]: 'Sửa kết nối sàn (SSO, webhook)',
  [Permission.ADD_TENANT]: 'Thêm sàn mới',
  [Permission.MANAGE_TEAM]: 'Quản lý nhóm & quyền'
};

export const AUDIT_CATEGORY_LABEL: Record<AuditCategory, string> = {
  [AuditCategory.STATEMENT]: 'sao kê',
  [AuditCategory.WITHDRAWAL]: 'lệnh rút',
  [AuditCategory.CONNECTION]: 'kết nối',
  [AuditCategory.TEAM]: 'nhóm',
  [AuditCategory.SUPPORT]: 'hỗ trợ'
};

export const ALL_TENANTS_LABEL = 'Tất cả sàn';
export const EMPTY_CELL = '—';
export const UNNAMED_MEMBER = 'Chưa có tên';
export const SAMPLE_MESSAGES = {
  require2fa: 'Bản mẫu: cài đặt bắt buộc 2FA chưa lưu',
  editMember: 'Bản mẫu: chỉnh sửa thành viên chưa lưu',
  newRole: 'Bản mẫu: vai trò mới chưa lưu',
  invite: (email: string) => `Bản mẫu: lời mời tới ${email} chưa gửi`
} as const;

// Anchor of the audit card; /audit redirects here
export const AUDIT_ANCHOR = 'audit';
