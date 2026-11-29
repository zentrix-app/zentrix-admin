import * as React from 'react';
import { Icons } from '@/components/icons';
import { ZGrid, zSpan } from '@/components/zentrix/primitives';
import { ADMIN_ROUTES } from '@/config/admin-nav-config';
import type { TenantDto, TenantStatementDto } from '../../api/types';
import { TenantTab } from '../../routes';
import { SetF0Form } from '../set-f0-form';
import { ConnectionCard } from './connection-card';
import { DetailEmpty } from './detail-empty';
import { F0Card } from './f0-card';
import { HotWalletCard } from './hot-wallet-card';
import { PlanPanel } from './plan/plan-panel';
import { DevelopersTab, FeaturesTab } from './saas-tabs';
import { SettingsCard } from './settings-card';
import { StatementsCard } from './statements-card';
import { TenantStats } from './tenant-stats';
import { TreeCard } from './tree-card';

interface PanelProps {
  tenant: TenantDto;
  statements: TenantStatementDto[];
}

const PANELS: Record<TenantTab, (props: PanelProps) => React.ReactNode> = {
  [TenantTab.OVERVIEW]: ({ tenant, statements }) => (
    <>
      <TenantStats tenant={tenant} />
      <ZGrid>
        <div className={zSpan(8)}>
          <ConnectionCard tenant={tenant} />
        </div>
        <div className={zSpan(4)}>
          <F0Card tenant={tenant} />
        </div>
        <div className={zSpan(12)}>
          <StatementsCard statements={statements} />
        </div>
      </ZGrid>
    </>
  ),
  [TenantTab.PLAN]: ({ tenant }) => <PlanPanel tenant={tenant} />,
  [TenantTab.CONNECTIONS]: ({ tenant }) => <ConnectionCard tenant={tenant} />,
  [TenantTab.DEVELOPERS]: ({ tenant }) => <DevelopersTab code={tenant.code} />,
  [TenantTab.STATEMENTS]: ({ statements }) => <StatementsCard statements={statements} />,
  [TenantTab.TREE]: ({ tenant }) => (
    <ZGrid>
      <div className={zSpan(tenant.f0 ? 5 : 12)}>
        <F0Card tenant={tenant} hideAssign />
      </div>
      {tenant.f0 ? (
        <div className={zSpan(7)}>
          <TreeCard tenant={tenant} />
        </div>
      ) : (
        <div className={zSpan(12)}>
          <SetF0Form tenantId={tenant.id} />
        </div>
      )}
    </ZGrid>
  ),
  [TenantTab.WALLET]: ({ tenant }) => <HotWalletCard tenant={tenant} />,
  [TenantTab.FEATURES]: ({ tenant }) => <FeaturesTab code={tenant.code} />,
  [TenantTab.NOTIFICATIONS]: () => (
    <DetailEmpty
      icon={<Icons.zBell size={18} />}
      title='Dùng mẫu thông báo chung'
      description='Sàn này đang dùng bộ mẫu thông báo mặc định. Sửa nội dung email và thông báo trong mục Mẫu thông báo.'
      actionLabel='Mở mẫu thông báo'
      actionHref={ADMIN_ROUTES.notifications}
    />
  ),
  [TenantTab.SETTINGS]: ({ tenant }) => <SettingsCard tenant={tenant} />
};

export function TenantTabPanel({ tab, ...props }: PanelProps & { tab: TenantTab }) {
  return <>{PANELS[tab](props)}</>;
}
