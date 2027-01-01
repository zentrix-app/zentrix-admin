'use client';

import { Icons } from '@/components/icons';
import PageContainer from '@/components/layout/page-container';
import { Skeleton } from '@/components/ui/skeleton';
import { ZButton, ZGrid, ZNote } from '@/components/zentrix/primitives';
import { useVaultSnapshot } from '../api/queries';
import { PAGE_EYEBROW } from '../constants';
import { buildVaultWarnings } from '../lib/warnings';
import { VaultAccountsCard } from './vault-accounts-card';
import { VaultEventsCard } from './vault-events-card';
import { VaultInfoCard } from './vault-info-card';
import { VaultStats } from './vault-stats';
import { VaultWarnings } from './vault-warnings';

const CARD_SKELETON_HEIGHT = 'h-64';

export function VaultView() {
  const { data, error, isFetching, refetch } = useVaultSnapshot();

  return (
    <PageContainer
      pageEyebrow={PAGE_EYEBROW}
      pageTitle='Vault chi trả'
      pageHeaderAction={
        <ZButton onClick={() => refetch()} disabled={isFetching}>
          <Icons.refresh /> Làm mới
        </ZButton>
      }
    >
      {error && !data && (
        <ZNote className='border-z-down-soft bg-z-down-soft text-z-down-text items-center'>
          <Icons.alertCircle className='size-4 shrink-0' />
          <span className='flex-1'>{error.message}</span>
        </ZNote>
      )}
      {data && <VaultWarnings warnings={buildVaultWarnings(data)} />}
      {(data || !error) && <VaultStats snapshot={data} />}
      {data ? (
        <ZGrid>
          <VaultAccountsCard snapshot={data} span={7} />
          <VaultInfoCard snapshot={data} span={5} />
          <VaultEventsCard snapshot={data} span={12} />
        </ZGrid>
      ) : (
        !error && <Skeleton className={CARD_SKELETON_HEIGHT} />
      )}
    </PageContainer>
  );
}
