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
  // Hidden from operators; the page itself is guarded too
  superAdminOnly?: boolean;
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
  emails: '/emails',
  withdrawals: '/withdrawals',
  vault: '/vault',
  statements: '/statements',
  members: '/members',
  team: '/team',
  audit: '/audit',
  login: '/login'
} as const;

// Sidebar groups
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
  },
  {
    label: 'Nền tảng',
    items: [
      {
        title: 'Gói dịch vụ',
        url: ADMIN_ROUTES.plans,
        icon: 'pro',
        description: 'Gói, giá và gói đang dùng của từng sàn'
      },
      {
        title: 'Mức sử dụng',
        url: ADMIN_ROUTES.usage,
        icon: 'adjustments',
        description: 'Thành viên, lệnh và lệnh rút của từng sàn so với hạn mức gói'
      },
      {
        title: 'Hoá đơn & doanh thu',
        url: ADMIN_ROUTES.billing,
        icon: 'billing',
        description: 'Hoá đơn theo tháng, ghi nhận thanh toán và doanh thu từ các sàn'
      }
    ]
  },
  {
    label: 'Hệ thống',
    items: [
      {
        title: 'Cờ tính năng',
        url: ADMIN_ROUTES.flags,
        icon: 'settings',
        description: 'Bật tắt tính năng cho mọi sàn hoặc tắt riêng từng sàn'
      },
      {
        title: 'Email',
        url: ADMIN_ROUTES.emails,
        icon: 'mail',
        description: 'Nội dung, người gửi và lịch sử của mọi email hệ thống',
        superAdminOnly: true
      },
      {
        title: 'Nhóm & quyền',
        url: ADMIN_ROUTES.team,
        icon: 'shieldCheck',
        description: 'Thêm người, phân quyền theo sàn và cấp lại đăng nhập',
        superAdminOnly: true
      },
      {
        title: 'Nhật ký thao tác',
        url: ADMIN_ROUTES.audit,
        icon: 'history',
        description: 'Ai đã làm gì, lúc nào, trên sàn nào'
      }
    ]
  }
];

// Groups an admin may open; until the role is known, super-admin pages stay hidden
export const visibleNavGroups = (isSuperAdmin: boolean): AdminNavGroup[] =>
  ADMIN_NAV_GROUPS.map((group) => ({
    ...group,
    items: group.items.filter((item) => isSuperAdmin || !item.superAdminOnly)
  })).filter((group) => group.items.length > 0);

export const ADMIN_NAV_ITEMS: AdminNavItem[] = ADMIN_NAV_GROUPS.flatMap((group) => group.items);

export const ADMIN_MOBILE_NAV_ITEMS: AdminNavItem[] = ADMIN_NAV_ITEMS.filter((item) => item.mobile);

export function isActivePath(pathname: string, url: string): boolean {
  if (url === '/') return pathname === '/';
  return pathname === url || pathname.startsWith(`${url}/`);
}
