'use client';

import * as React from 'react';
import { ZGrid, ZNote, zSpan } from '@/components/zentrix/primitives';
import { Icons } from '@/components/icons';
import { PlanFeature, type PlanDto } from '@/features/subscriptions/api/types';
import {
  useApiKeys,
  useSigningSecret,
  useWebhookDeliveries,
  useWebhookEndpoints
} from '../api/queries';
import type { SigningSecretDto, WebhookDeliveryDto, WebhookEndpointDto } from '../api/types';
import { ApiKeysCard } from './api-keys-card';
import { DeliveriesCard } from './deliveries-card';
import { PlanLockedCard } from './plan-locked-card';
import { SigningSecretCard } from './signing-secret-card';
import { WebhooksCard } from './webhooks-card';

interface WebhookSectionProps {
  tenantCode: string;
  endpoints: WebhookEndpointDto[];
  deliveries: WebhookDeliveryDto[];
  secret: SigningSecretDto | null;
}

function WebhookSection({ tenantCode, endpoints, deliveries, secret }: WebhookSectionProps) {
  const [items, setItems] = React.useState(endpoints);
  return (
    <>
      <div className={zSpan(8)}>
        <WebhooksCard tenantCode={tenantCode} endpoints={items} onChange={setItems} />
      </div>
      <div className={zSpan(4)}>
        <SigningSecretCard initial={secret} />
      </div>
      <div className={zSpan(12)}>
        <DeliveriesCard deliveries={deliveries} endpoints={items} />
      </div>
    </>
  );
}

interface DevelopersPanelProps {
  tenantCode: string;
  plan: PlanDto | null;
  upgradeHref: string;
  loading?: React.ReactNode;
}

export function DevelopersPanel({ tenantCode, plan, upgradeHref, loading }: DevelopersPanelProps) {
  const keys = useApiKeys(tenantCode);
  const endpoints = useWebhookEndpoints(tenantCode);
  const deliveries = useWebhookDeliveries(tenantCode);
  const secret = useSigningSecret(tenantCode);

  if (keys.isLoading || endpoints.isLoading || deliveries.isLoading || secret.isLoading) {
    return <>{loading}</>;
  }

  const features = new Set(plan?.features ?? []);
  const planName = plan?.name ?? 'hiện tại';

  return (
    <div className='flex flex-col gap-5'>
      <ZNote>
        <Icons.zInfo size={15} className='text-z-muted mt-px shrink-0' aria-hidden='true' />
        Dữ liệu mẫu: khoá, endpoint và thay đổi ở đây chỉ nằm trên trình duyệt, chưa có backend.
      </ZNote>
      <ZGrid>
        <div className={zSpan(12)}>
          {features.has(PlanFeature.API_ACCESS) ? (
            <ApiKeysCard tenantCode={tenantCode} initialKeys={keys.data ?? []} />
          ) : (
            <PlanLockedCard
              title='API key'
              description='Gói hiện tại không gồm truy cập API.'
              planName={planName}
              upgradeHref={upgradeHref}
            />
          )}
        </div>
        {features.has(PlanFeature.WEBHOOKS) ? (
          <WebhookSection
            tenantCode={tenantCode}
            endpoints={endpoints.data ?? []}
            deliveries={deliveries.data ?? []}
            secret={secret.data ?? null}
          />
        ) : (
          <div className={zSpan(12)}>
            <PlanLockedCard
              title='Webhook'
              description='Nhận sự kiện trade.created, commission.settled, withdrawal.confirmed theo thời gian thực. Có từ gói Growth.'
              planName={planName}
              upgradeHref={upgradeHref}
            />
          </div>
        )}
      </ZGrid>
    </div>
  );
}
