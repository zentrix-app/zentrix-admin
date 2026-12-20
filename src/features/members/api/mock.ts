// Design-aligned sample data; replace once member admin endpoints exist in the backend
import { MemberDto, MemberLevel, MemberStatus, MtPlatform, UnownedMtAccountDto } from './types';

export const MOCK_MEMBERS: MemberDto[] = [
  {
    id: 'm-exn-1',
    tenantCode: 'exness',
    name: 'Nguyễn Văn Minh',
    initials: 'MN',
    avatarTone: 1,
    level: MemberLevel.F0,
    email: 'minh.nguyen@gmail.com',
    referralCode: 'MINH888',
    mtAccounts: ['51200118', '51200342'],
    monthLots: 1900.8,
    joinedAt: '2026-10-02',
    status: MemberStatus.ACTIVE
  },
  {
    id: 'm-exn-2',
    tenantCode: 'exness',
    name: 'Trần Thị Lan',
    initials: 'TL',
    avatarTone: 2,
    level: MemberLevel.F1,
    uplineName: 'Nguyễn Văn Minh',
    email: 'lan.tran@gmail.com',
    referralCode: 'LANTRAN',
    mtAccounts: ['51210077'],
    monthLots: 612.4,
    joinedAt: '2026-10-03',
    status: MemberStatus.ACTIVE
  },
  {
    id: 'm-exn-3',
    tenantCode: 'exness',
    name: 'Nguyễn Thị Phương Thảo',
    initials: 'PT',
    avatarTone: 3,
    level: MemberLevel.F1,
    uplineName: 'Nguyễn Văn Minh',
    email: 'thao.ntp@gmail.com',
    referralCode: 'THAO68',
    mtAccounts: ['51211904'],
    monthLots: 488.15,
    joinedAt: '2026-10-04',
    status: MemberStatus.ACTIVE
  },
  {
    id: 'm-exn-4',
    tenantCode: 'exness',
    name: 'Lê Văn Hùng',
    initials: 'VH',
    avatarTone: 3,
    level: MemberLevel.F2,
    uplineName: 'Trần Thị Lan',
    email: 'hung.le@gmail.com',
    mtAccounts: ['51230561'],
    monthLots: 138,
    joinedAt: '2026-10-05',
    status: MemberStatus.NEGATIVE_BALANCE
  },
  {
    id: 'm-exn-5',
    tenantCode: 'exness',
    name: 'Đặng Thu Hà',
    initials: 'TH',
    avatarTone: 4,
    level: MemberLevel.F2,
    uplineName: 'Trần Thị Lan',
    email: 'ha.dang@gmail.com',
    mtAccounts: ['51248830'],
    monthLots: 64.2,
    joinedAt: '2026-10-12',
    status: MemberStatus.ACTIVE
  },
  {
    id: 'm-exn-6',
    tenantCode: 'exness',
    name: 'Khoa Nguyễn',
    initials: 'KN',
    avatarTone: 5,
    level: MemberLevel.F2,
    email: 'khoa.ng@gmail.com',
    mtAccounts: [],
    monthLots: 3.2,
    status: MemberStatus.UNLINKED
  },
  {
    id: 'm-exn-7',
    tenantCode: 'exness',
    name: 'Trương Văn Phúc',
    initials: 'VP',
    avatarTone: 1,
    level: MemberLevel.F2,
    uplineName: 'Trần Thị Lan',
    email: 'phuc.truong@gmail.com',
    mtAccounts: ['51252417'],
    monthLots: 52.6,
    joinedAt: '2026-10-18',
    status: MemberStatus.ACTIVE
  },
  {
    id: 'm-sanb-1',
    tenantCode: 'sanb',
    name: 'Phạm Quốc Bảo',
    initials: 'QB',
    avatarTone: 2,
    level: MemberLevel.F1,
    uplineName: 'Võ Thành Đạt',
    email: 'bao.pham@gmail.com',
    referralCode: 'BAOPQ',
    mtAccounts: ['70010245'],
    monthLots: 220.5,
    joinedAt: '2026-10-21',
    status: MemberStatus.ACTIVE
  },
  {
    id: 'm-sanb-2',
    tenantCode: 'sanb',
    name: 'Hoàng Mỹ Linh',
    initials: 'ML',
    avatarTone: 4,
    level: MemberLevel.F2,
    uplineName: 'Phạm Quốc Bảo',
    email: 'linh.hoang@gmail.com',
    mtAccounts: ['70010988'],
    monthLots: 41.75,
    joinedAt: '2026-10-25',
    status: MemberStatus.ACTIVE
  }
];

export const MOCK_UNOWNED_MT_ACCOUNTS: UnownedMtAccountDto[] = [
  {
    account: '51299870',
    tenantCode: 'exness',
    platform: MtPlatform.MT5,
    lastTradeAt: '2026-11-07',
    monthLots: 16
  },
  {
    account: '51301442',
    tenantCode: 'exness',
    platform: MtPlatform.MT5,
    lastTradeAt: '2026-11-06',
    monthLots: 42.4
  },
  { account: '70019951', tenantCode: 'exness', platform: MtPlatform.MT4_CENT, monthLots: 0 }
];
