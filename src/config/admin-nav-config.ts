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

export const ADMIN_NAV_ITEMS: AdminNavItem[] = ADMIN_NAV_GROUPS.flatMap((group) => group.items);
