'use client';

import { usePathname } from 'next/navigation';
import { ZTabs } from '@/components/zentrix/primitives';
import { BROKER_DATA_TABS, isActivePath } from '@/config/admin-nav-config';
import { useNavCounts } from '@/features/navigation/use-nav-counts';

// Switches between the pages that follow a broker's data: received, compared, refused
export function BrokerDataTabs() {
  const pathname = usePathname();
  const counts = useNavCounts();
  const active = BROKER_DATA_TABS.find((tab) => isActivePath(pathname, tab.url));
  return (
    <ZTabs
      ariaLabel='Dữ liệu sàn'
      value={active?.url ?? ''}
      items={BROKER_DATA_TABS.map((tab) => ({
        value: tab.url,
        label: tab.title,
        href: tab.url,
        count: (tab.countKey && counts[tab.countKey]) ?? undefined
      }))}
    />
  );
}
