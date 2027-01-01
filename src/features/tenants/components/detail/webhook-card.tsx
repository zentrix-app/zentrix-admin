'use client';

import * as React from 'react';
import { Icons } from '@/components/icons';
import { ZButton, ZCard, ZCardBody, ZCardHeader, ZPill } from '@/components/zentrix/primitives';
import type { TenantConnectionDto } from '../../api/connection';
import type { TenantDto } from '../../api/types';
import { useNewWebhookSecret } from '../../hooks/use-new-webhook-secret';
import { ConnectionSection } from '../../routes';
import { isNewTenant } from '../../utils/new-tenant';
import { WebhookSecretDialog } from './webhook-secret-dialog';
import { WebhookSecretResult } from './webhook-secret-result';

interface WebhookCardProps {
  tenant: TenantDto;
  connection: TenantConnectionDto;
  canEdit: boolean;
}

export function WebhookCard({ tenant, connection, canEdit }: WebhookCardProps) {
  const [confirming, setConfirming] = React.useState(false);
  const key = useNewWebhookSecret(tenant.id);
  const { hasWebhookSecret } = connection;
  const needsConfirm = hasWebhookSecret || !isNewTenant(tenant);
  const confirm = async () => {
    await key.generate();
    setConfirming(false);
  };
  return (
    <ZCard id={ConnectionSection.WEBHOOK} aria-label='Webhook lệnh' className='scroll-mt-20'>
      <ZCardHeader
        title='Khóa webhook'
        subtitle='Sàn ký mỗi lệnh gửi về bằng khóa này, lệnh ký sai bị từ chối'
        action={
          <ZPill tone={hasWebhookSecret ? 'up' : 'warn'}>
            {hasWebhookSecret ? 'Đã có khóa' : 'Chưa có khóa'}
          </ZPill>
        }
      />
      <ZCardBody>
        <div className='flex flex-wrap items-center justify-between gap-3'>
          <span className='text-z-muted text-[12px]'>
            Khóa ký chỉ hiện một lần lúc tạo, sau đó không xem lại được.
          </span>
          {canEdit && (
            <ZButton
              onClick={needsConfirm ? () => setConfirming(true) : key.generate}
              disabled={key.busy}
            >
              <Icons.lock /> {hasWebhookSecret ? 'Tạo khóa mới' : 'Tạo khóa'}
              {needsConfirm && '…'}
            </ZButton>
          )}
        </div>
      </ZCardBody>
      {confirming && (
        <WebhookSecretDialog
          tenantName={tenant.name}
          connection={connection}
          busy={key.busy}
          onConfirm={confirm}
          onClose={() => setConfirming(false)}
        />
      )}
      {key.secret && (
        <WebhookSecretResult tenantName={tenant.name} secret={key.secret} onClose={key.clear} />
      )}
    </ZCard>
  );
}
