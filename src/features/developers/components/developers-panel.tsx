'use client';

import { ZGrid, zSpan } from '@/components/zentrix/primitives';
import { ApiKeysCard } from './api-keys-card';
import { DeliveriesCard } from './deliveries-card';
import { WebhooksCard } from './webhooks-card';

// API keys, webhook endpoints and their deliveries of one tenant
export function DevelopersPanel({ tenantId }: { tenantId: string }) {
  return (
    <ZGrid>
      <div className={zSpan(12)}>
        <ApiKeysCard tenantId={tenantId} />
      </div>
      <div className={zSpan(12)}>
        <WebhooksCard tenantId={tenantId} />
      </div>
      <div className={zSpan(12)}>
        <DeliveriesCard tenantId={tenantId} />
      </div>
    </ZGrid>
  );
}
