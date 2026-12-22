import { Icons } from '@/components/icons';

export enum NavCountKey {
  WITHDRAWALS = 'WITHDRAWALS',
  STATEMENTS = 'STATEMENTS'
}

export interface AdminNavItem {
  title: string;
  url: string;
  icon: keyof typeof Icons;
  description?: string;
  countKey?: NavCountKey;
  // Shown in the phone bottom tab bar
  mobile?: boolean;
}

export interface AdminNavGroup {
  label: string;
  items: AdminNavItem[];
}

export const ADMIN_ROUTES = {
  dashboard: '/',
  agents: '/agents',
  tenants: '/tenants',
  tenantNew: '/tenants/new',
  plans: '/plans',
  usage: '/usage',
  billing: '/billing',
  flags: '/feature-flags',
  withdrawals: '/withdrawals',
  vault: '/vault',
  statements: '/statements',
  members: '/members',
  team: '/team',
  audit: '/team#audit',
  notifications: '/notifications',
  login: '/login'
} as const;

// Sidebar groups; SaaS pages (team, notifications, plans, usage, billing, flags) run on sample data and stay out of the menu
export const ADMIN_NAV_GROUPS: AdminNavGroup[] = [
  {
    label: 'Phân tích',
    items: [
      {
        title: 'Tổng quan',
        url: ADMIN_ROUTES.dashboard,
        icon: 'zOverview',
        description: 'Hoa hồng, khối lượng, thành viên và lệnh rút trên mọi sàn',
        mobile: true
      },
      {
        title: 'Bảng đại lý F1',
        url: ADMIN_ROUTES.agents,
        icon: 'zNetwork',
        description: 'Xếp hạng đại lý F1 theo hoa hồng, khối lượng và trader'
      }
    ]
  },
  {
    label: 'Vận hành',
    items: [
      {
        title: 'Sàn đối tác',
        url: ADMIN_ROUTES.tenants,
        icon: 'zLayers',
        description: 'Tenant, kết nối, ví nóng và F0 của từng sàn',
        mobile: true
      },
      {
        title: 'Lệnh rút',
        url: ADMIN_ROUTES.withdrawals,
        icon: 'zWallet',
        description: 'Theo dõi lệnh rút on-chain, xác nhận hoặc hoàn tiền',
        countKey: NavCountKey.WITHDRAWALS,
        mobile: true
      },
      {
        title: 'Vault chi trả',
        url: ADMIN_ROUTES.vault,
        icon: 'lock',
        description: 'Trạng thái vault on-chain, ví giữ quyền và sự kiện gần đây'
      },
      {
        title: 'Sao kê',
        url: ADMIN_ROUTES.statements,
        icon: 'page',
        description: 'Sao kê hằng ngày của sàn, kéo lại hoặc tải lên',
        countKey: NavCountKey.STATEMENTS
      },
      {
        title: 'Đại lý & trader',
        url: ADMIN_ROUTES.members,
        icon: 'zUsers',
        description: 'Tra cứu F0, F1, F2 và tài khoản MT trên mọi sàn'
      }
    ]
  }
];

export const ADMIN_NAV_ITEMS: AdminNavItem[] = ADMIN_NAV_GROUPS.flatMap((group) => group.items);

export const ADMIN_MOBILE_NAV_ITEMS: AdminNavItem[] = ADMIN_NAV_ITEMS.filter((item) => item.mobile);

export function isActivePath(pathname: string, url: string): boolean {
  if (url === '/') return pathname === '/';
  return pathname === url || pathname.startsWith(`${url}/`);
}
