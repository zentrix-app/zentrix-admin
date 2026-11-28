import { Icons } from '@/components/icons';

export interface AdminNavItem {
  title: string;
  url: string;
  icon: keyof typeof Icons;
  description?: string;
  badge?: string;
  shortcut?: [string, string];
}

export interface AdminNavGroup {
  label: string;
  items: AdminNavItem[];
}

export const ADMIN_NAV_GROUPS: AdminNavGroup[] = [
  {
    label: 'Điều Hành & Nghiệp Vụ',
    items: [
      {
        title: 'Tổng Quan Hệ Thống',
        url: '/',
        icon: 'zOverview',
        description: 'Báo cáo thanh khoản ví nóng, tiến độ payout và mạng lưới sàn'
      },
      {
        title: 'Quản Lý Payout & Ví Nóng',
        url: '/payouts',
        icon: 'zWallet',
        description: 'Duyệt lệnh rút tiền, giám sát quỹ EVM và phát sóng giao dịch'
      },
      {
        title: 'Quản Trị Tenant & Sàn',
        url: '/tenants',
        icon: 'zNetwork',
        description: 'Thiết lập Master IB F0, quản trị mã sàn và tỷ lệ chia sẻ'
      },
      {
        title: 'Thanh Tra Cây Affiliate',
        url: '/tree',
        icon: 'zTrades',
        description: 'Truy vấn phân cấp cây bảo trợ đại lý toàn mạng lưới'
      }
    ]
  }
];

// Preserved for test compatibility
export const ADMIN_NAV_ITEMS: AdminNavItem[] = [
  {
    title: 'Tổng Quan Hệ Thống',
    url: '/admin',
    icon: 'dashboard',
    description: 'Báo cáo số dư ví nóng, tải hệ thống và tình trạng backend'
  },
  {
    title: 'Quản Lý Payout & Ví Nóng',
    url: '/admin/payouts',
    icon: 'coin',
    description: 'Duyệt lệnh rút tiền, giám sát quỹ EVM và phát sóng lại lệnh lỗi'
  },
  {
    title: 'Quản Trị Tenant & Sàn',
    url: '/admin/tenants',
    icon: 'layoutGrid',
    description: 'Thiết lập Master IB F0, quản trị mã sàn và kết nối API'
  },
  {
    title: 'Thanh Tra Cây Affiliate',
    url: '/admin/tree',
    icon: 'history',
    description: 'Tra cứu cấu trúc cây đại lý bất kỳ trong hệ thống'
  }
];
