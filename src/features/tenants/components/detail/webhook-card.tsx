'use client';

import * as React from 'react';
import { Icons } from '@/components/icons';
import { ZButton, ZCard, ZCardBody, ZCardHeader, ZPill } from '@/components/zentrix/primitives';
import type { TenantConnectionDto } from '../../api/connection';
import { ConnectionSection } from '../../routes';
import { WebhookSecretDialog } from './webhook-secret-dialog';

interface WebhookCardProps {
  tenantId: string;
  tenantName: string;
  connection: TenantConnectionDto;
  canEdit: boolean;
}

export function WebhookCard({ tenantId, tenantName, connection, canEdit }: WebhookCardProps) {
  const [open, setOpen] = React.useState(false);
  const { hasWebhookSecret } = connection;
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
            <ZButton onClick={() => setOpen(true)}>
              <Icons.lock /> {hasWebhookSecret ? 'Tạo khóa mới…' : 'Tạo khóa…'}
            </ZButton>
          )}
        </div>
      </ZCardBody>
      {open && (
        <WebhookSecretDialog
          tenantId={tenantId}
          tenantName={tenantName}
          connection={connection}
          onClose={() => setOpen(false)}
        />
      )}
    </ZCard>
  );
}
