'use client';

import { ZCard, ZCardBody, ZCardHeader } from '@/components/zentrix/primitives';
import type { TenantConnectionDto } from '../../api/connection';
import { useBrokerUrl } from '../../broker-url';
import { callbacksToSend, memberSignInUrl, webhookUrl } from '../../utils/handoff';
import { callbackSharedText } from '../../utils/setup-steps';
import { LABEL_CLASS } from '../form/field-styles';
import { CopyHandoffButton } from '../setup/copy-handoff-button';
import { CopyField } from '../shared/copy-field';
import { TenantBanner } from '../shared/tenant-banner';

interface HandoffCardProps {
  tenantName: string;
  connection: TenantConnectionDto;
}

function CallbackFields({ connection }: { connection: TenantConnectionDto }) {
  const { sharedWith } = connection;
  if (sharedWith.length > 0) {
    return (
      <TenantBanner>
        <b className='text-z-fg'>Chưa có callback để gửi sàn.</b> {callbackSharedText(sharedWith)}
      </TenantBanner>
    );
  }
  const callbacks = callbacksToSend(connection);
  if (callbacks.length === 0) {
    return (
      <TenantBanner>Backend chưa khai báo callback SSO (AUTH_SSO_REDIRECT_URIS).</TenantBanner>
    );
  }
  return callbacks.map((url, i) => (
    <div key={url}>
      <label htmlFor={`callback-${i}`} className={LABEL_CLASS}>
        Callback SSO
      </label>
      <CopyField id={`callback-${i}`} value={url} label='callback SSO' />
    </div>
  ));
}

// Everything the broker's engineers need from Zentrix, apart from secrets
export function HandoffCard({ tenantName, connection }: HandoffCardProps) {
  const url = webhookUrl(connection, useBrokerUrl());
  const signInUrl = memberSignInUrl(connection);
  return (
    <ZCard aria-label='Thông tin gửi cho sàn'>
      <ZCardHeader
        title='Thông tin gửi cho sàn'
        subtitle='Sàn đăng ký callback cho SSO và gửi lệnh đóng tới URL webhook'
        action={<CopyHandoffButton tenantName={tenantName} connection={connection} />}
      />
      <ZCardBody className='gap-4'>
        {signInUrl && (
          <div>
            <label htmlFor='member-sign-in-url' className={LABEL_CLASS}>
              Trang đăng nhập cho khách của sàn
            </label>
            <CopyField id='member-sign-in-url' value={signInUrl} label='trang đăng nhập' />
          </div>
        )}
        <CallbackFields connection={connection} />
        <div>
          <label htmlFor='webhook-url' className={LABEL_CLASS}>
            URL webhook
          </label>
          <CopyField
            id='webhook-url'
            value={url || connection.webhookPath}
            label={url ? 'URL webhook' : 'đường dẫn webhook'}
          />
          {!url && (
            <div className='text-z-muted mt-1.5 text-[11px]'>
              Chưa cấu hình BROKER_PUBLIC_URL: ghép sau địa chỉ công khai của broker-svc trước khi
              gửi cho sàn.
            </div>
          )}
        </div>
      </ZCardBody>
    </ZCard>
  );
}
