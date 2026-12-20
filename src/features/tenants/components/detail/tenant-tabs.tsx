import { ZTabs, type ZTabItem } from '@/components/zentrix/primitives';
import { TenantTab, tenantDetailHref } from '../../routes';

const TAB_LABELS: Record<TenantTab, string> = {
  [TenantTab.OVERVIEW]: 'Tổng quan',
  [TenantTab.CONNECTIONS]: 'Kết nối',
  [TenantTab.STATEMENTS]: 'Sao kê',
  [TenantTab.TREE]: 'Cây & F0',
  [TenantTab.WALLET]: 'Ví nóng',
  [TenantTab.NOTIFICATIONS]: 'Mẫu thông báo',
  [TenantTab.SETTINGS]: 'Cài đặt sàn',
  [TenantTab.PLAN]: 'Gói & usage',
  [TenantTab.DEVELOPERS]: 'API & webhook',
  [TenantTab.FEATURES]: 'Tính năng'
};

const TAB_VALUES = new Set<string>(Object.values(TenantTab));

export function parseTenantTab(value: string | undefined): TenantTab {
  return value && TAB_VALUES.has(value) ? (value as TenantTab) : TenantTab.OVERVIEW;
}

interface TenantTabsProps {
  code: string;
  active: TenantTab;
  // Statements needing attention, shown as a badge
  statementAlerts: number;
}

export function TenantTabs({ code, active, statementAlerts }: TenantTabsProps) {
  const items: ZTabItem<TenantTab>[] = Object.values(TenantTab).map((tab) => ({
    value: tab,
    label: TAB_LABELS[tab],
    href: tenantDetailHref(code, tab),
    count: tab === TenantTab.STATEMENTS ? statementAlerts : undefined
  }));
  return <ZTabs items={items} value={active} ariaLabel='Mục của sàn' />;
}
