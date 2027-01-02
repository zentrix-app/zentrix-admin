'use client';

import * as React from 'react';
import { Icons } from '@/components/icons';
import PageContainer from '@/components/layout/page-container';
import { Skeleton } from '@/components/ui/skeleton';
import { LoadErrorCard } from '@/components/zentrix/load-error';
import { ZButton } from '@/components/zentrix/primitives';
import { useSettlementAutomation } from '@/features/settlements/api/queries';
import { explorerOf } from '@/features/settlements/lib/chain';
import { isPositive } from '@/features/settlements/lib/money';
import { hasFailed } from '@/lib/query-group';
import { usePlatformWallet } from '../api/queries';
import { WALLET_EYEBROW } from '../constants';
import { BrokerFeesCard } from './broker-fees-card';
import { PlatformLedgerCard } from './platform-ledger-card';
import { PlatformWalletSummary } from './platform-wallet-summary';
import { RecordTransferDialog } from './record-transfer-dialog';
import { TransfersCard } from './transfers-card';

// Zentrix's own balance; super admins only, guarded by the route
export function PlatformWalletView() {
  const query = usePlatformWallet();
  // Only names the treasury and its chain, so the page works without it
  const treasury = useSettlementAutomation().data?.treasury;
  const [recording, setRecording] = React.useState(false);
  const { data: wallet } = query;
  const explorer = explorerOf(treasury?.chainId);

  return (
    <PageContainer
      pageEyebrow={WALLET_EYEBROW}
      pageTitle='Ví Zentrix'
      pageDescription='Số dư ghi trong hệ thống. Tiền thật vẫn ở ví treasury cho tới khi người giữ khóa chuyển đi.'
      pageHeaderAction={
        <ZButton
          variant='primary'
          disabled={!wallet || !isPositive(wallet.balanceUsd)}
          onClick={() => setRecording(true)}
        >
          <Icons.add aria-hidden='true' /> Ghi lần chuyển
        </ZButton>
      }
    >
      {hasFailed(query) && <LoadErrorCard title='Không tải được ví Zentrix' query={query} />}
      {query.isLoading && <Skeleton className='h-[104px] w-full rounded-[20px]' />}
      {wallet && (
        <>
          <PlatformWalletSummary wallet={wallet} />
          <BrokerFeesCard brokers={wallet.brokers} />
        </>
      )}
      <PlatformLedgerCard explorer={explorer} />
      <TransfersCard explorer={explorer} />
      {recording && wallet && (
        <RecordTransferDialog
          balanceUsd={wallet.balanceUsd}
          treasury={treasury?.address}
          onClose={() => setRecording(false)}
        />
      )}
    </PageContainer>
  );
}
