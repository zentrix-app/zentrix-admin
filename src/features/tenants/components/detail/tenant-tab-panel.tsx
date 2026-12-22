import * as React from 'react';
import { ZGrid, zSpan } from '@/components/zentrix/primitives';
import type { TenantDto, TenantStatementDto } from '../../api/types';
import { TenantTab } from '../../routes';
import { ConnectionCard } from './connection-card';
import { F0Card } from './f0-card';
import { HotWalletCard } from './hot-wallet-card';
import { SettingsCard } from './settings-card';
import { StatementsCard } from './statements-card';
import { TenantStats } from './tenant-stats';
import { TreePanel } from './tree-panel';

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
          <StatementsCard tenant={tenant} statements={statements} />
        </div>
      </ZGrid>
    </>
  ),
  [TenantTab.CONNECTIONS]: ({ tenant }) => <ConnectionCard tenant={tenant} />,
  [TenantTab.STATEMENTS]: ({ tenant, statements }) => (
    <StatementsCard tenant={tenant} statements={statements} />
  ),
  [TenantTab.TREE]: ({ tenant }) => <TreePanel tenant={tenant} />,
  [TenantTab.WALLET]: ({ tenant }) => <HotWalletCard tenant={tenant} />,
  [TenantTab.SETTINGS]: ({ tenant }) => <SettingsCard tenant={tenant} />
};

export function TenantTabPanel({ tab, ...props }: PanelProps & { tab: TenantTab }) {
  return <>{PANELS[tab](props)}</>;
}
