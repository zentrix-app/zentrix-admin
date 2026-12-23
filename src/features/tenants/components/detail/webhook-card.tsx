'use client';

import * as React from 'react';
import { Icons } from '@/components/icons';
import { ZButton, ZCard, ZCardBody, ZCardHeader, ZPill } from '@/components/zentrix/primitives';
import type { TenantConnectionDto } from '../../api/connection';
import { CopyField } from '../shared/copy-field';
import { LABEL_CLASS } from '../wizard/field-styles';
import { WebhookSecretDialog } from './webhook-secret-dialog';

interface WebhookCardProps {
  tenantId: string;
  tenantName: string;
  connection: TenantConnectionDto;
  canEdit: boolean;
}

export function WebhookCard({ tenantId, tenantName, connection, canEdit }: WebhookCardProps) {
  const [open, setOpen] = React.useState(false);
  const { hasWebhookSecret, webhookPath } = connection;
  return (
    <ZCard aria-label='Webhook lệnh'>
      <ZCardHeader
        title='Webhook lệnh'
        subtitle='Sàn gửi mỗi lệnh đóng tới đường dẫn này, ký bằng khóa bên dưới'
        action={
          <ZPill tone={hasWebhookSecret ? 'up' : 'warn'}>
            {hasWebhookSecret ? 'Đã có khóa' : 'Chưa có khóa'}
          </ZPill>
        }
      />
      <ZCardBody className='gap-4'>
        <div>
          <label htmlFor='webhook-path' className={LABEL_CLASS}>
            Đường dẫn
          </label>
          <CopyField id='webhook-path' value={webhookPath} label='đường dẫn webhook' />
          <div className='text-z-muted mt-1.5 text-[11px]'>
            Ghép sau địa chỉ công khai của broker-svc trước khi gửi cho sàn.
          </div>
        </div>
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
