import * as React from 'react';
import { ZGrid, zSpan } from '@/components/zentrix/primitives';
import { DevelopersPanel } from '@/features/developers/components/developers-panel';
import { PlatformFeePanel } from '@/features/platform-fee/components/platform-fee-panel';
import type { QueryLike } from '@/lib/query-group';
import type { TenantDto, TenantStatementDto } from '../../api/types';
import { TenantTab } from '../../routes';
import { CommissionCard } from './commission-card';
import { ConnectionCard } from './connection-card';
import { ConnectionPanel } from './connection-panel';
import { F0Card } from './f0-card';
import { HotWalletCard } from './hot-wallet-card';
import { SettingsPanel } from './settings-panel';
import { StatementsCard } from './statements-card';
import { TenantStats } from './tenant-stats';
import { TreePanel } from './tree-panel';

interface PanelProps {
  tenant: TenantDto;
  statements: TenantStatementDto[];
  statementsQuery: QueryLike;
}

const PANELS: Record<TenantTab, (props: PanelProps) => React.ReactNode> = {
  [TenantTab.OVERVIEW]: ({ tenant, statements, statementsQuery }) => (
    <>
      <TenantStats tenant={tenant} />
      <ZGrid>
        <div className={zSpan(8)}>
          <ConnectionCard tenant={tenant} className='h-full' />
        </div>
        <div className={zSpan(4)}>
          <F0Card tenant={tenant} />
        </div>
        {tenant.commission30d && (
          <div className={zSpan(12)}>
            <CommissionCard commission={tenant.commission30d} />
          </div>
        )}
        <div className={zSpan(12)}>
          <StatementsCard tenant={tenant} statements={statements} query={statementsQuery} />
        </div>
      </ZGrid>
    </>
  ),
  [TenantTab.CONNECTIONS]: ({ tenant }) => <ConnectionPanel tenant={tenant} />,
  [TenantTab.STATEMENTS]: ({ tenant, statements, statementsQuery }) => (
    <StatementsCard tenant={tenant} statements={statements} query={statementsQuery} />
  ),
  [TenantTab.TREE]: ({ tenant }) => <TreePanel tenant={tenant} />,
  [TenantTab.FEES]: ({ tenant }) => (
    <PlatformFeePanel tenantId={tenant.id} tenantName={tenant.name} />
  ),
  [TenantTab.WALLET]: ({ tenant }) => <HotWalletCard tenant={tenant} />,
  [TenantTab.DEVELOPERS]: ({ tenant }) => <DevelopersPanel tenantId={tenant.id} />,
  [TenantTab.SETTINGS]: ({ tenant }) => <SettingsPanel tenant={tenant} />
};

export function TenantTabPanel({ tab, ...props }: PanelProps & { tab: TenantTab }) {
  return <>{PANELS[tab](props)}</>;
}
