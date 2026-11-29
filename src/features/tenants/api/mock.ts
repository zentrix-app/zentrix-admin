// Design-aligned sample data; replace once tenant admin endpoints exist in the backend
import { HealthLevel, StatementStatus, TenantDto, TenantStatementDto, TenantStatus } from './types';

export const MOCK_TENANTS: TenantDto[] = [
  {
    id: '00000000-0000-0000-0000-000000005101',
    code: 'exness',
    name: 'Exness',
    initial: 'e',
    domain: 'exness.zentrix.io',
    status: TenantStatus.ACTIVE,
    createdAt: '2026-10-02',
    memberCount: 198,
    f1Count: 12,
    f2Count: 186,
    unlinkedCount: 14,
    monthCommissionUsd: 15206.4,
    commission30dUsd: 44310.75,
    runningWithdrawalUsdt: 2480,
    runningWithdrawalCount: 6,
    hotWalletUsdt: 48210.55,
    hotWalletGasBnb: 1.284,
    hotWalletAddress: '0x1F3a9b0c4E2d7A6f8B1c3D5e7F9a2B4c6D8e7c20',
    connectionCheckedAt: '10:11',
    sso: {
      level: HealthLevel.OK,
      label: 'Ổn',
      headline: 'Hoạt động',
      hint: 'OIDC · 412 lượt đăng nhập 7 ngày'
    },
    webhook: {
      level: HealthLevel.OK,
      label: '2 phút trước',
      headline: 'Nhận đều',
      hint: 'Sự kiện gần nhất 2 phút trước · 0 lỗi 24h'
    },
    statement: {
      level: HealthLevel.WARN,
      label: 'Một phần 07/11',
      headline: '07/11 một phần',
      hint: 'Tự kéo 09:00 giờ VN (02:00 UTC)'
    },
    f0: {
      name: 'Nguyễn Văn Minh',
      initials: 'MN',
      email: 'minh.nguyen@gmail.com',
      referralCode: 'MINH888',
      brokerClientId: 'exn-minh',
      since: '2026-10-02'
    }
  },
  {
    id: '00000000-0000-0000-0000-000000005102',
    code: 'sanb',
    name: '[Sàn đối tác B]',
    initial: 'B',
    markTone: 2,
    domain: 'sanb.zentrix.io',
    status: TenantStatus.ACTIVE,
    createdAt: '2026-10-20',
    memberCount: 64,
    f1Count: 5,
    f2Count: 59,
    unlinkedCount: 3,
    monthCommissionUsd: 3120,
    commission30dUsd: 8107.45,
    runningWithdrawalUsdt: 0,
    runningWithdrawalCount: 0,
    hotWalletUsdt: 13321.55,
    hotWalletGasBnb: 0.412,
    hotWalletAddress: '0x8a2Cd41e5F7b9A0c3E6d8B2f4A1c7E9d0B3f51aa',
    connectionCheckedAt: '10:08',
    sso: {
      level: HealthLevel.OK,
      label: 'Ổn',
      headline: 'Hoạt động',
      hint: 'OIDC · 96 lượt đăng nhập 7 ngày'
    },
    webhook: {
      level: HealthLevel.OK,
      label: '5 phút trước',
      headline: 'Nhận đều',
      hint: 'Sự kiện gần nhất 5 phút trước · 0 lỗi 24h'
    },
    statement: {
      level: HealthLevel.OK,
      label: 'Đủ 07/11',
      headline: '07/11 đầy đủ',
      hint: 'Tự kéo 09:00 giờ VN (02:00 UTC)'
    },
    f0: {
      name: '[F0 Sàn B]',
      initials: 'FB',
      email: 'ha.tran@gmail.com',
      referralCode: 'HA2026',
      brokerClientId: 'sanb-ha01',
      since: '2026-10-20'
    }
  },
  {
    id: '00000000-0000-0000-0000-000000005103',
    code: 'sanc',
    name: '[Sàn đối tác C]',
    initial: 'C',
    markTone: 3,
    domain: 'sanc.zentrix.io',
    status: TenantStatus.SETUP,
    setupStep: 2,
    createdAt: '2026-11-06',
    sso: {
      level: HealthLevel.WARN,
      label: 'Chưa xong',
      headline: 'Chưa xong',
      hint: 'Thiếu Client secret'
    },
    webhook: { level: HealthLevel.NONE, label: '—' },
    statement: { level: HealthLevel.NONE, label: '—' }
  }
];

export const MOCK_TENANT_STATEMENTS: Record<string, TenantStatementDto[]> = {
  exness: [
    {
      date: '2026-11-07',
      status: StatementStatus.PARTIAL,
      tradeCount: 162,
      commissionUsd: 1296.4,
      note: '2 dòng thiếu close_time'
    },
    { date: '2026-11-06', status: StatementStatus.PROCESSED, tradeCount: 158, commissionUsd: 1264 },
    { date: '2026-11-05', status: StatementStatus.FAILED, note: 'Tổng không khớp các dòng' },
    {
      date: '2026-11-04',
      status: StatementStatus.PROCESSED,
      tradeCount: 171,
      commissionUsd: 1368.8
    }
  ],
  sanb: [
    { date: '2026-11-07', status: StatementStatus.PROCESSED, tradeCount: 41, commissionUsd: 328 },
    { date: '2026-11-06', status: StatementStatus.PROCESSED, tradeCount: 37, commissionUsd: 296 },
    { date: '2026-11-05', status: StatementStatus.PROCESSED, tradeCount: 44, commissionUsd: 352 }
  ]
};
