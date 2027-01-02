'use client';

import * as React from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import { LoadErrorCard } from '@/components/zentrix/load-error';
import { hasFailed } from '@/lib/query-group';
import { useFeeRates } from '../api/queries';
import { FeeHistoryCard } from './fee-history-card';
import { FeeRatesCard } from './fee-rates-card';
import { RateDialog } from './rate-dialog';
import { RemoveRateDialog } from './remove-rate-dialog';

enum Ask {
  SET = 'SET',
  REMOVE = 'REMOVE'
}

interface PlatformFeePanelProps {
  tenantId: string;
  tenantName: string;
}

// Zentrix's fee per lot at one broker; super admins only, guarded by the tab
export function PlatformFeePanel({ tenantId, tenantName }: PlatformFeePanelProps) {
  const query = useFeeRates(tenantId);
  const [ask, setAsk] = React.useState<{ kind: Ask; symbol?: string } | null>(null);
  const { data } = query;
  const close = () => setAsk(null);
  if (hasFailed(query)) return <LoadErrorCard title='Không tải được phí Zentrix' query={query} />;
  if (!data) return <Skeleton className='h-64 w-full rounded-[20px]' />;
  const dialog = { tenantId, tenantName, rates: data, onClose: close };
  return (
    <>
      <FeeRatesCard
        rates={data}
        onSet={(symbol) => setAsk({ kind: Ask.SET, symbol })}
        onRemove={(symbol) => setAsk({ kind: Ask.REMOVE, symbol })}
      />
      <FeeHistoryCard history={data.history} />
      {ask?.kind === Ask.SET && <RateDialog {...dialog} symbol={ask.symbol} />}
      {ask?.kind === Ask.REMOVE && ask.symbol && (
        <RemoveRateDialog {...dialog} symbol={ask.symbol} />
      )}
    </>
  );
}
