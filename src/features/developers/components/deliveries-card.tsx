'use client';

import { toast } from 'sonner';
import { Icons } from '@/components/icons';
import {
  ZButton,
  ZCard,
  ZCardBody,
  ZCardHeader,
  ZPill,
  ZTable,
  ZTd,
  ZTh,
  zText
} from '@/components/zentrix/primitives';
import { formatAmount } from '@/lib/format-number';
import { cn } from '@/lib/utils';
import type { WebhookDeliveryDto, WebhookEndpointDto } from '../api/types';
import { SAMPLE_NOTE } from '../constants';
import { formatDateTime, isHttpOk } from '../utils';

// No delivery endpoint yet: say plainly that nothing was resent
function resend(d: WebhookDeliveryDto) {
  toast.info(`Chưa gửi lại ${d.event}`, { description: SAMPLE_NOTE });
}

interface DeliveriesCardProps {
  deliveries: WebhookDeliveryDto[];
  endpoints: WebhookEndpointDto[];
}

export function DeliveriesCard({ deliveries, endpoints }: DeliveriesCardProps) {
  const urlById = new Map(endpoints.map((e) => [e.id, e.url]));

  return (
    <ZCard aria-label='Lần gửi gần đây'>
      <ZCardHeader
        title={
          <>
            Lần gửi gần đây
            <span className='text-z-muted ml-2 text-[12px] font-normal'>
              {deliveries.filter((d) => !isHttpOk(d.httpStatus)).length} lỗi trong{' '}
              {deliveries.length} lần gửi
            </span>
          </>
        }
      />
      <ZCardBody className='px-0 pb-2'>
        {deliveries.length === 0 ? (
          <p className='text-z-muted m-0 px-5 py-6 text-center text-[13px]'>Chưa có lần gửi nào.</p>
        ) : (
          <ZTable>
            <thead>
              <tr>
                <ZTh>Sự kiện</ZTh>
                <ZTh>Endpoint</ZTh>
                <ZTh>HTTP</ZTh>
                <ZTh align='right'>Độ trễ</ZTh>
                <ZTh>Thời điểm</ZTh>
                <ZTh align='right'>
                  <span className='sr-only'>Hành động</span>
                </ZTh>
              </tr>
            </thead>
            <tbody>
              {deliveries.map((d) => {
                const ok = isHttpOk(d.httpStatus);
                return (
                  <tr key={d.id}>
                    <ZTd className={zText.mono}>{d.event}</ZTd>
                    <ZTd
                      className={cn(zText.mono, 'text-z-muted max-w-[240px] truncate')}
                      title={urlById.get(d.endpointId)}
                    >
                      {urlById.get(d.endpointId) ?? d.endpointId}
                    </ZTd>
                    <ZTd>
                      <ZPill tone={ok ? 'up' : 'down'} className='font-mono'>
                        {d.httpStatus}
                      </ZPill>
                    </ZTd>
                    <ZTd align='right'>{formatAmount(d.latencyMs, 0)} ms</ZTd>
                    <ZTd className='text-[13px]'>{formatDateTime(d.at)}</ZTd>
                    <ZTd align='right'>
                      <ZButton
                        size='sm'
                        onClick={() => resend(d)}
                        aria-label={`Gửi lại ${d.event} lúc ${formatDateTime(d.at)}`}
                      >
                        <Icons.refresh className='size-3.5' aria-hidden='true' /> Gửi lại
                      </ZButton>
                    </ZTd>
                  </tr>
                );
              })}
            </tbody>
          </ZTable>
        )}
      </ZCardBody>
    </ZCard>
  );
}
