import type { ZTone } from '@/components/zentrix/primitives';
import { AdminRole, AdminStatus, AuditCategory } from './api/types';
import { Capability, roleCan } from './capabilities';

export const ROLE_ORDER: AdminRole[] = [
  AdminRole.SUPER_ADMIN,
  AdminRole.OPERATOR,
  AdminRole.TENANT
];

export const ROLE_LABEL: Record<AdminRole, string> = {
  [AdminRole.SUPER_ADMIN]: 'Quản trị cấp cao',
  [AdminRole.OPERATOR]: 'Vận hành',
  [AdminRole.TENANT]: 'Tài khoản của sàn'
};

export const ROLE_HINT: Record<AdminRole, string> = {
  [AdminRole.SUPER_ADMIN]: 'Luôn thấy và sửa được mọi sàn.',
  [AdminRole.OPERATOR]: 'Vận hành hằng ngày trên các sàn được giao.',
  [AdminRole.TENANT]: 'Dành cho người của sàn: chỉ xem dữ liệu sàn mình và gửi sao kê để duyệt.'
};

export const ROLE_TONE: Record<AdminRole, ZTone> = {
  [AdminRole.SUPER_ADMIN]: 'pri',
  [AdminRole.OPERATOR]: 'neu',
  [AdminRole.TENANT]: 'info'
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

// One line per right, in the order of the role table on /team
export const CAPABILITY_ROWS: { label: string; capability: Capability }[] = [
  {
    label: 'Xem số liệu, thành viên, lệnh rút, sao kê, đối soát',
    capability: Capability.VIEW_DATA
  },
  { label: 'Gửi sao kê để duyệt', capability: Capability.SUBMIT_STATEMENT },
  { label: 'Duyệt, từ chối, xác nhận lệnh rút', capability: Capability.SETTLE_WITHDRAWAL },
  { label: 'Xem số dư và sổ cái của thành viên', capability: Capability.VIEW_WALLET },
  { label: 'Khoá ví, tạm ngưng thành viên', capability: Capability.MANAGE_MEMBER },
  { label: 'Duyệt hồ sơ xác minh danh tính', capability: Capability.REVIEW_KYC },
  { label: 'Trả lời yêu cầu hỗ trợ', capability: Capability.ANSWER_SUPPORT },
  { label: 'Kéo lại sao kê từ nguồn của sàn', capability: Capability.PULL_STATEMENT },
  { label: 'Thử lại hoặc bỏ qua dữ liệu lỗi', capability: Capability.RESOLVE_INGEST },
  { label: 'Xem kết nối của sàn', capability: Capability.VIEW_CONNECTION },
  { label: 'Xem vault chi trả', capability: Capability.VIEW_VAULT },
  { label: 'Xem cờ tính năng', capability: Capability.VIEW_FLAGS },
  { label: 'Xem nhật ký thao tác', capability: Capability.VIEW_AUDIT },
  { label: 'Gửi góp ý cho đội kỹ thuật', capability: Capability.SEND_FEEDBACK },
  { label: 'Tải sao kê lên và áp dụng ngay', capability: Capability.UPLOAD_STATEMENT },
  { label: 'Duyệt sao kê sàn gửi', capability: Capability.REVIEW_SUBMISSION },
  { label: 'Tạo kỳ đối soát, ghi tiền sàn trả', capability: Capability.MANAGE_SETTLEMENT },
  { label: 'Xem khả năng chi trả của nền tảng', capability: Capability.VIEW_SOLVENCY },
  {
    label: 'Đặt phí Zentrix theo lot, xem và ghi ví Zentrix',
    capability: Capability.MANAGE_PLATFORM_FEE
  },
  { label: 'Điều chỉnh số dư ví', capability: Capability.ADJUST_BALANCE },
  {
    label: 'Thêm sàn, đổi trạng thái, kết nối và API đối tác',
    capability: Capability.MANAGE_TENANT
  },
  {
    label: 'Sửa gói, gán gói, lập hoá đơn, ghi nhận tiền',
    capability: Capability.MANAGE_BILLING
  },
  { label: 'Bật hoặc tắt cờ tính năng', capability: Capability.MANAGE_FLAGS },
  { label: 'Sửa mẫu email, người gửi và xem lịch sử gửi', capability: Capability.MANAGE_EMAILS },
  { label: 'Quản lý tài khoản quản trị', capability: Capability.MANAGE_TEAM }
];

const ROLE_SCOPE: Record<AdminRole, Access> = {
  [AdminRole.SUPER_ADMIN]: Access.FULL,
  [AdminRole.OPERATOR]: Access.SCOPED,
  [AdminRole.TENANT]: Access.SCOPED
};

export const accessOf = (role: AdminRole, capability: Capability): Access =>
  roleCan(role, capability) ? ROLE_SCOPE[role] : Access.NONE;

export const AUDIT_CATEGORY_LABEL: Record<AuditCategory, string> = {
  [AuditCategory.WITHDRAWAL]: 'Lệnh rút',
  [AuditCategory.WALLET]: 'Ví',
  [AuditCategory.STATEMENT]: 'Sao kê',
  [AuditCategory.TENANT]: 'Sàn',
  [AuditCategory.CONNECTION]: 'Kết nối',
  [AuditCategory.TEAM]: 'Nhóm',
  [AuditCategory.BILLING]: 'Gói và hoá đơn',
  [AuditCategory.FLAG]: 'Cờ tính năng',
  [AuditCategory.EMAIL]: 'Email',
  [AuditCategory.SETTLEMENT]: 'Đối soát',
  [AuditCategory.MEMBER]: 'Thành viên',
  [AuditCategory.PARTNER]: 'API đối tác',
  [AuditCategory.KYC]: 'Xác minh danh tính',
  [AuditCategory.SUPPORT]: 'Hỗ trợ'
};

export const ALL_TENANTS_LABEL = 'Tất cả sàn';
export const NO_TENANTS_LABEL = 'Chưa giao sàn nào';
export const EMPTY_CELL = '—';
export const MIN_PASSWORD_LENGTH = 12;
export const MAX_PASSWORD_BYTES = 72;
