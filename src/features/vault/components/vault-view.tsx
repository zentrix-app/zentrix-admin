'use client';

import { Icons } from '@/components/icons';
import PageContainer from '@/components/layout/page-container';
import { Skeleton } from '@/components/ui/skeleton';
import { ZButton, ZGrid, ZNote } from '@/components/zentrix/primitives';
import { useVaultSnapshot } from '../api/queries';
import { buildVaultWarnings } from '../lib/warnings';
import { VaultAccountsCard } from './vault-accounts-card';
import { VaultEventsCard } from './vault-events-card';
import { VaultInfoCard } from './vault-info-card';
import { VaultStats } from './vault-stats';
import { VaultWarnings } from './vault-warnings';

const CARD_SKELETON_HEIGHT = 'h-64';

const vnTime = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Ho_Chi_Minh',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hour12: false
});

export function VaultView() {
  const { data, error, isFetching, refetch } = useVaultSnapshot();

  return (
    <PageContainer
      pageTitle='Vault chi trả'
      pageHeaderAction={
        <div className='flex items-center gap-3'>
          {data && (
            <span className='num text-z-muted text-[12px]'>
              Đọc lúc {vnTime.format(new Date(data.readAt))}
            </span>
          )}
          <ZButton onClick={() => refetch()} disabled={isFetching}>
            <Icons.refresh /> Làm mới
          </ZButton>
        </div>
      }
    >
      {error && (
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
