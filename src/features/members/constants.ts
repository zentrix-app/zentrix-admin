import type { ZTone } from '@/components/zentrix/primitives';
import { ADMIN_ROUTES } from '@/config/admin-nav-config';
import { MemberDto, MemberLevel, MemberStatus } from './api/types';

export enum MemberFilter {
  ALL = 'ALL',
  F1 = 'F1',
  F2 = 'F2',
  UNLINKED = 'UNLINKED',
  SUSPENDED = 'SUSPENDED'
}

export const MEMBER_FILTER_PREDICATE: Record<MemberFilter, (m: MemberDto) => boolean> = {
  [MemberFilter.ALL]: () => true,
  [MemberFilter.F1]: (m) => m.level === MemberLevel.F1,
  [MemberFilter.F2]: (m) => m.level === MemberLevel.F2,
  [MemberFilter.UNLINKED]: (m) => m.unlinked,
  [MemberFilter.SUSPENDED]: (m) => m.status === MemberStatus.SUSPENDED
};

export const MEMBER_FILTER_LABEL: Record<MemberFilter, string> = {
  [MemberFilter.ALL]: 'Tất cả',
  [MemberFilter.F1]: 'F1',
  [MemberFilter.F2]: 'F2',
  [MemberFilter.UNLINKED]: 'Chưa liên kết',
  [MemberFilter.SUSPENDED]: 'Tạm ngưng'
};

export const MEMBER_STATUS_META: Record<MemberStatus, { tone: ZTone; label: string }> = {
  [MemberStatus.ACTIVE]: { tone: 'up', label: 'Hoạt động' },
  [MemberStatus.SUSPENDED]: { tone: 'down', label: 'Tạm ngưng' },
  [MemberStatus.NEGATIVE_BALANCE]: { tone: 'down', label: 'Số dư âm' },
  [MemberStatus.UNLINKED]: { tone: 'warn', label: 'Chưa liên kết' }
};

export const NOT_SIGNED_IN_META = { tone: 'neu', label: 'Chưa đăng nhập' } as const;

// "Hoạt động" says nothing about somebody who never signed in; every other state shows beside it
export function memberStates(member: MemberDto): { tone: ZTone; label: string }[] {
  const status = MEMBER_STATUS_META[member.status];
  if (member.signedIn) return [status];
  return member.status === MemberStatus.ACTIVE
    ? [NOT_SIGNED_IN_META]
    : [status, NOT_SIGNED_IN_META];
}

export const MEMBER_LEVEL_TONE: Record<MemberLevel, ZTone> = {
  [MemberLevel.F0]: 'pri',
  [MemberLevel.F1]: 'neu',
  [MemberLevel.F2]: 'neu'
};

// An F2 placed directly under an F0 has no agent, but their trades are paid
export function uplineLabel({ unlinked, underF0, uplineName }: MemberDto): string {
  if (unlinked) return UNPLACED_LABEL;
  if (underF0)
    return [NO_AGENT_LABEL, uplineName && `F0 ${uplineName}`].filter(Boolean).join(' · ');
  return uplineName ?? EMPTY_CELL;
}

// Lot columns cover the current calendar month
export const PERIOD_LABEL = 'tháng này';
export const ALL_TENANTS_LABEL = 'Tất cả sàn';
export const EMPTY_CELL = '—';
// The broker has not placed them yet
const UNPLACED_LABEL = 'Chưa thuộc ai (lệnh đang chờ)';
const NO_AGENT_LABEL = 'Không có đại lý';
export const SEARCH_PLACEHOLDER = 'Tên, email, mã khách, tài khoản MT';
// Prefills the search, e.g. from the agent panel's "Lọc theo đại lý này"
export const QUERY_PARAM = 'q';

export const membersHref = (search: string): string =>
  `${ADMIN_ROUTES.members}?${new URLSearchParams({ [QUERY_PARAM]: search })}`;

export const CSV_HEADER = [
  'Sàn',
  'Họ tên',
  'Email',
  'Cấp',
  'Cấp trên',
  'Mã khách bên sàn',
  'Tài khoản MT',
  'Lot tháng',
  'Vào cây',
  'Trạng thái'
];

// 2026-10-02 → 02/10/2026
export function formatDate(isoDate?: string): string {
  if (!isoDate) return EMPTY_CELL;
  const [year, month, day] = isoDate.split('-');
  return `${day}/${month}/${year}`;
}

// 2026-11-07 → 07/11
export function formatShortDate(isoDate: string): string {
  const [, month, day] = isoDate.split('-');
  return `${day}/${month}`;
}

// Case- and diacritic-insensitive search across identity fields and upline
const normalize = (text: string): string =>
  text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/đ/gi, 'd')
    .toLowerCase();

export function matchesMember(member: MemberDto, query: string): boolean {
  const q = normalize(query.trim());
  if (!q) return true;
  const haystack = [
    member.name,
    member.email ?? '',
    member.clientId ?? '',
    member.uplineName ?? '',
    ...member.mtAccounts
  ];
  return haystack.some((field) => normalize(field).includes(q));
}
