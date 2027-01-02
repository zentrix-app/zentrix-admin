import { Icons } from '@/components/icons';
import { Capability } from '@/features/team/capabilities';

export enum NavCountKey {
  WITHDRAWALS = 'WITHDRAWALS',
  STATEMENTS = 'STATEMENTS',
  INGEST_FAILURES = 'INGEST_FAILURES',
  KYC = 'KYC',
  SUPPORT = 'SUPPORT'
}

// One of several pages behind a single entry
export interface AdminNavTab {
  title: string;
  url: string;
  description?: string;
  countKey?: NavCountKey;
}

export interface AdminNavItem {
  title: string;
  // For the phone tab bar, where the title does not fit
  shortTitle?: string;
  url: string;
  icon: keyof typeof Icons;
  description?: string;
  countKey?: NavCountKey;
  // Pages the entry stands for; url is the first one and the badge adds up their counts
  tabs?: AdminNavTab[];
  // Right needed to see the entry and open the page; none means every admin
  capability?: Capability;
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
  kyc: '/kyc',
  support: '/support',
  settlements: '/settlements',
  platformWallet: '/platform-wallet',
  trades: '/trades',
  reconciliation: '/reconciliation',
  ingestFailures: '/ingest-failures',
  team: '/team',
  audit: '/audit',
  system: '/system',
  login: '/login'
} as const;

// The stages of a broker's data: received, compared, refused
export const BROKER_DATA_TABS: AdminNavTab[] = [
  {
    title: 'Sao kê',
    url: ADMIN_ROUTES.statements,
    description: 'Sao kê hằng ngày của sàn, kéo lại hoặc tải lên',
    countKey: NavCountKey.STATEMENTS
  },
  {
    title: 'Đối chiếu sao kê',
    url: ADMIN_ROUTES.reconciliation,
    description: 'So sao kê của sàn với lệnh hệ thống đã ghi nhận theo ngày'
  },
  {
    title: 'Dữ liệu lỗi',
    url: ADMIN_ROUTES.ingestFailures,
    description: 'Dòng bị từ chối từ sao kê, webhook và hệ thống hoa hồng',
    countKey: NavCountKey.INGEST_FAILURES
  }
];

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
        description: 'Tenant, kết nối, ví nóng và F0 của từng sàn'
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
        description: 'Trạng thái vault on-chain, ví giữ quyền và sự kiện gần đây',
        capability: Capability.VIEW_VAULT
      },
      {
        title: 'Đại lý & trader',
        shortTitle: 'Thành viên',
        url: ADMIN_ROUTES.members,
        icon: 'zUsers',
        description: 'Tra cứu F0, F1, F2 và tài khoản MT trên mọi sàn',
        mobile: true
      },
      {
        title: 'Xác minh danh tính',
        url: ADMIN_ROUTES.kyc,
        icon: 'shieldCheck',
        description: 'Xem và duyệt hồ sơ giấy tờ của thành viên',
        countKey: NavCountKey.KYC,
        capability: Capability.REVIEW_KYC
      },
      {
        title: 'Hỗ trợ',
        url: ADMIN_ROUTES.support,
        icon: 'chat',
        description: 'Yêu cầu hỗ trợ của thành viên',
        countKey: NavCountKey.SUPPORT,
        mobile: true,
        capability: Capability.ANSWER_SUPPORT
      }
    ]
  },
  {
    label: 'Đối soát & dữ liệu',
    items: [
      {
        title: 'Đối soát sàn',
        url: ADMIN_ROUTES.settlements,
        icon: 'coin',
        description: 'Tiền từng sàn còn phải trả, kỳ đối soát và giải ngân hoa hồng'
      },
      {
        title: 'Ví Zentrix',
        url: ADMIN_ROUTES.platformWallet,
        icon: 'wallet',
        description: 'Phí theo lot đã thu, đang chờ đối soát và các lần chuyển khỏi treasury',
        capability: Capability.MANAGE_PLATFORM_FEE
      },
      {
        title: 'Lệnh giao dịch',
        url: ADMIN_ROUTES.trades,
        icon: 'trendingUp',
        description: 'Tra từng lệnh: sàn trả bao nhiêu, chia cho ai, tiền đang ở đâu'
      },
      {
        title: 'Dữ liệu sàn',
        url: ADMIN_ROUTES.statements,
        icon: 'page',
        description: 'Sao kê đã nhận, đối chiếu với hệ thống và các dòng bị từ chối',
        tabs: BROKER_DATA_TABS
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
        title: 'Tình trạng hệ thống',
        url: ADMIN_ROUTES.system,
        icon: 'server',
        description: 'Việc cần xử lý, dịch vụ, sao lưu, hạn mức rút và phiên bản đang chạy',
        capability: Capability.VIEW_SYSTEM
      },
      {
        title: 'Cờ tính năng',
        url: ADMIN_ROUTES.flags,
        icon: 'settings',
        description: 'Bật tắt tính năng cho mọi sàn hoặc tắt riêng từng sàn',
        capability: Capability.VIEW_FLAGS
      },
      {
        title: 'Email',
        url: ADMIN_ROUTES.emails,
        icon: 'mail',
        description: 'Nội dung, người gửi và lịch sử của mọi email hệ thống',
        capability: Capability.MANAGE_EMAILS
      },
      {
        title: 'Nhóm & quyền',
        url: ADMIN_ROUTES.team,
        icon: 'shieldCheck',
        description: 'Thêm người, phân quyền theo sàn và cấp lại đăng nhập',
        capability: Capability.MANAGE_TEAM
      },
      {
        title: 'Nhật ký thao tác',
        url: ADMIN_ROUTES.audit,
        icon: 'history',
        description: 'Ai đã làm gì, lúc nào, trên sàn nào',
        capability: Capability.VIEW_AUDIT
      }
    ]
  }
];

type Can = (capability: Capability) => boolean;

// Groups an admin may open; until the role is known, pages that need a right stay hidden
export const visibleNavGroups = (can: Can): AdminNavGroup[] =>
  ADMIN_NAV_GROUPS.map((group) => ({
    ...group,
    items: group.items.filter((item) => !item.capability || can(item.capability))
  })).filter((group) => group.items.length > 0);

export const ADMIN_NAV_ITEMS: AdminNavItem[] = ADMIN_NAV_GROUPS.flatMap((group) => group.items);

export const ADMIN_MOBILE_NAV_ITEMS: AdminNavItem[] = ADMIN_NAV_ITEMS.filter((item) => item.mobile);

export function isActivePath(pathname: string, url: string): boolean {
  if (url === '/') return pathname === '/';
  return pathname === url || pathname.startsWith(`${url}/`);
}

export const isActiveItem = (pathname: string, item: AdminNavItem): boolean =>
  (item.tabs ?? [item]).some((page) => isActivePath(pathname, page.url));

// Pages without a nav entry of their own come first, so they win over their parent
const GUARDED_ROUTES: { url: string; capability?: Capability }[] = [
  { url: ADMIN_ROUTES.tenantNew, capability: Capability.MANAGE_TENANT },
  ...ADMIN_NAV_ITEMS
];

// Right a direct visit to this path needs
export const routeCapability = (pathname: string): Capability | undefined =>
  GUARDED_ROUTES.find((route) => isActivePath(pathname, route.url))?.capability;
