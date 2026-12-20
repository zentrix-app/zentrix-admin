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
  statements: '/statements',
  members: '/members',
  team: '/team',
  audit: '/team#audit',
  notifications: '/notifications',
  login: '/login'
} as const;

// Sidebar groups follow the Redesign canvas; "Thương mại" keeps the SaaS pages reachable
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
  },
  {
    label: 'Hệ thống',
    items: [
      {
        title: 'Nhóm & quyền',
        url: ADMIN_ROUTES.team,
        icon: 'shieldCheck',
        description: 'Thành viên vận hành, vai trò, phạm vi sàn và nhật ký'
      },
      {
        title: 'Mẫu thông báo',
        url: ADMIN_ROUTES.notifications,
        icon: 'zBell',
        description: 'Email và thông báo trong app gửi cho đại lý, trader'
      }
    ]
  },
  {
    label: 'Thương mại',
    items: [
      {
        title: 'Gói dịch vụ',
        url: ADMIN_ROUTES.plans,
        icon: 'stack2',
        description: 'Bảng giá, giới hạn và tính năng của từng gói'
      },
      {
        title: 'Usage & giới hạn',
        url: ADMIN_ROUTES.usage,
        icon: 'trendingUp',
        description: 'Mức sử dụng của từng sàn so với hạn mức gói'
      },
      {
        title: 'Billing',
        url: ADMIN_ROUTES.billing,
        icon: 'creditCard',
        description: 'Hoá đơn, MRR và công nợ của các sàn'
      },
      {
        title: 'Feature flags',
        url: ADMIN_ROUTES.flags,
        icon: 'adjustments',
        description: 'Bật tắt tính năng toàn hệ thống hoặc theo sàn'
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
