import { ZTabs, type ZTabItem } from '@/components/zentrix/primitives';
import { TenantTab, tenantDetailHref } from '../../routes';

const TAB_LABELS: Record<TenantTab, string> = {
  [TenantTab.OVERVIEW]: 'Tổng quan',
  [TenantTab.CONNECTIONS]: 'Kết nối',
  [TenantTab.STATEMENTS]: 'Sao kê',
  [TenantTab.TREE]: 'Cây & F0',
  [TenantTab.FEES]: 'Phí Zentrix',
  [TenantTab.WALLET]: 'Ví nóng',
  [TenantTab.DEVELOPERS]: 'API & webhook',
  [TenantTab.SETTINGS]: 'Cài đặt sàn'
};

const TAB_VALUES = new Set<string>(Object.values(TenantTab));

export function parseTenantTab(value: string | undefined): TenantTab {
  return value && TAB_VALUES.has(value) ? (value as TenantTab) : TenantTab.OVERVIEW;
}

interface TenantTabsProps {
  code: string;
  active: TenantTab;
  // Tabs this admin may open, in order
  tabs: TenantTab[];
  // Statements needing attention, shown as a badge; absent while unknown
  statementAlerts?: number;
}

export function TenantTabs({ code, active, tabs, statementAlerts }: TenantTabsProps) {
  const items: ZTabItem<TenantTab>[] = tabs.map((tab) => ({
    value: tab,
    label: TAB_LABELS[tab],
    href: tenantDetailHref(code, tab),
    count: tab === TenantTab.STATEMENTS ? statementAlerts : undefined
  }));
  return <ZTabs items={items} value={active} ariaLabel='Mục của sàn' />;
}
