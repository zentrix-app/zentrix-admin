// Design-aligned sample data; replace once team/audit endpoints exist in the backend
import {
  AuditCategory,
  AuditEntryDto,
  MemberStatus,
  Permission,
  RolePermissionMatrix,
  TeamMemberDto,
  TeamRole,
  TeamSettingsDto
} from './types';

export const MOCK_TEAM_MEMBERS: TeamMemberDto[] = [
  {
    id: 'op-admin',
    name: 'Admin Zentrix',
    initials: 'AD',
    avatarTone: 5,
    email: 'admin@zentrix.io',
    role: TeamRole.OWNER,
    tenantCodes: [],
    twoFactorEnabled: true,
    status: MemberStatus.ACTIVE,
    lastActiveLabel: 'Đang online'
  },
  {
    id: 'op-quan',
    name: 'Trần Minh Quân',
    initials: 'TQ',
    avatarTone: 2,
    email: 'quan@zentrix.io',
    role: TeamRole.OPERATIONS,
    tenantCodes: [],
    twoFactorEnabled: true,
    status: MemberStatus.ACTIVE,
    lastActiveLabel: '12 phút trước'
  },
  {
    id: 'op-trang',
    name: 'Lê Thu Trang',
    initials: 'LT',
    avatarTone: 4,
    email: 'trang@zentrix.io',
    role: TeamRole.SUPPORT,
    tenantCodes: ['exness'],
    twoFactorEnabled: true,
    status: MemberStatus.ACTIVE,
    lastActiveLabel: 'hôm qua'
  },
  {
    id: 'op-ha',
    initials: 'HN',
    avatarTone: 3,
    email: 'ha.nguyen@zentrix.io',
    role: TeamRole.ACCOUNTING,
    tenantCodes: ['exness', 'sanb'],
    twoFactorEnabled: false,
    status: MemberStatus.INVITED,
    lastActiveLabel: 'Đã mời · chờ chấp nhận'
  }
];

export const MOCK_TEAM_SETTINGS: TeamSettingsDto = { requireTwoFactor: true };

const ALL_PERMISSIONS = new Set(Object.values(Permission));

export const MOCK_ROLE_PERMISSIONS: RolePermissionMatrix = {
  [TeamRole.OWNER]: ALL_PERMISSIONS,
  [TeamRole.OPERATIONS]: new Set([
    Permission.VIEW_DATA,
    Permission.APPROVE_WITHDRAWAL,
    Permission.MANAGE_STATEMENTS,
    Permission.EDIT_CONNECTION
  ]),
  [TeamRole.ACCOUNTING]: new Set([
    Permission.VIEW_DATA,
    Permission.APPROVE_WITHDRAWAL,
    Permission.MANAGE_STATEMENTS
  ]),
  [TeamRole.SUPPORT]: new Set([Permission.VIEW_DATA])
};

const entry = (
  id: string,
  at: string,
  actorId: string,
  category: AuditCategory,
  action: string,
  tenantCode?: string
): AuditEntryDto => ({ id, at, actorId, category, action, tenantCode });

// Sample log is read "today" = 08/11, as in the design
export const MOCK_AUDIT_AS_OF = '2026-11-08T10:00:00+07:00';

export const MOCK_AUDIT_LOG: AuditEntryDto[] = [
  entry(
    'a12',
    '2026-11-08T09:58:00+07:00',
    'op-admin',
    AuditCategory.STATEMENT,
    'Kéo lại sao kê 07/11',
    'exness'
  ),
  entry(
    'a11',
    '2026-11-08T09:41:00+07:00',
    'op-quan',
    AuditCategory.WITHDRAWAL,
    'Xác nhận thành công WD-8779 · block 38192011',
    'exness'
  ),
  entry(
    'a10',
    '2026-11-08T08:12:00+07:00',
    'op-quan',
    AuditCategory.CONNECTION,
    'Lưu Client ID SSO',
    'sanc'
  ),
  entry(
    'a09',
    '2026-11-08T07:30:00+07:00',
    'op-quan',
    AuditCategory.STATEMENT,
    'Tải sao kê 06/11 (CSV)',
    'sanb'
  ),
  entry(
    'a08',
    '2026-11-07T16:20:00+07:00',
    'op-admin',
    AuditCategory.TEAM,
    'Mời ha.nguyen@zentrix.io làm Kế toán'
  ),
  entry(
    'a07',
    '2026-11-07T14:02:00+07:00',
    'op-quan',
    AuditCategory.WITHDRAWAL,
    'Duyệt lệnh rút WD-8775 · 1.250 USDT',
    'sanb'
  ),
  entry(
    'a06',
    '2026-11-07T10:05:00+07:00',
    'op-trang',
    AuditCategory.SUPPORT,
    'Gửi lại email OTP cho m•••h@gmail.com',
    'exness'
  ),
  entry(
    'a05',
    '2026-11-06T18:44:00+07:00',
    'op-admin',
    AuditCategory.CONNECTION,
    'Đổi URL webhook sao kê',
    'exness'
  ),
  entry(
    'a04',
    '2026-11-06T11:17:00+07:00',
    'op-quan',
    AuditCategory.WITHDRAWAL,
    'Hoàn tiền WD-8761 · ví sai mạng',
    'exness'
  ),
  entry(
    'a03',
    '2026-11-05T09:20:00+07:00',
    'op-admin',
    AuditCategory.TEAM,
    'Bật bắt buộc 2FA cho mọi người'
  ),
  entry(
    'a02',
    '2026-11-04T15:36:00+07:00',
    'op-trang',
    AuditCategory.SUPPORT,
    'Mở khoá tài khoản trader t•••n@gmail.com',
    'exness'
  ),
  entry(
    'a01',
    '2026-11-04T08:05:00+07:00',
    'op-quan',
    AuditCategory.CONNECTION,
    'Tạo Client Secret SSO mới',
    'sanc'
  )
];
