'use client';

import * as React from 'react';
import { toast } from 'sonner';
import { Icons } from '@/components/icons';
import {
  ZButton,
  ZCard,
  ZCardBody,
  ZCardHeader,
  ZHealth,
  ZPill,
  ZTable,
  ZTd,
  ZTh,
  zText
} from '@/components/zentrix/primitives';
import { cn } from '@/lib/utils';
import { WebhookEvent, WebhookStatus, type WebhookEndpointDto } from '../api/types';
import { SAMPLE_NOTE, WEBHOOK_STATUS_META } from '../constants';
import { formatRate, rateLevel } from '../utils';
import { WebhookDialog, type EndpointValues } from './webhook-dialog';

const EMPTY_VALUES: EndpointValues = {
  url: '',
  events: [WebhookEvent.TRADE_CREATED],
  enabled: true
};

function toValues(endpoint: WebhookEndpointDto): EndpointValues {
  return {
    url: endpoint.url,
    events: endpoint.events,
    enabled: endpoint.status !== WebhookStatus.DISABLED
  };
}

function nextStatus(prev: WebhookStatus | undefined, enabled: boolean): WebhookStatus {
  if (!enabled) return WebhookStatus.DISABLED;
  return prev && prev !== WebhookStatus.DISABLED ? prev : WebhookStatus.ACTIVE;
}

interface WebhooksCardProps {
  tenantCode: string;
  endpoints: WebhookEndpointDto[];
  onChange: (endpoints: WebhookEndpointDto[]) => void;
}

export function WebhooksCard({ tenantCode, endpoints, onChange }: WebhooksCardProps) {
  // null: closed; { endpoint: null }: add; otherwise edit
  const [dialog, setDialog] = React.useState<{ endpoint: WebhookEndpointDto | null } | null>(null);

  const save = (values: EndpointValues) => {
    const editing = dialog?.endpoint;
    const { enabled, url, events } = values;
    if (editing) {
      onChange(
        endpoints.map((e) =>
          e.id === editing.id ? { ...e, url, events, status: nextStatus(e.status, enabled) } : e
        )
      );
    } else {
      onChange([
        ...endpoints,
        {
          id: `wh_${Date.now().toString(36)}`,
          tenantCode,
          url,
          events,
          status: nextStatus(undefined, enabled),
          createdAt: new Date().toISOString().slice(0, 10)
        }
      ]);
    }
    toast.success('Đã lưu endpoint trên giao diện', { description: SAMPLE_NOTE });
  };

  return (
    <ZCard aria-label='Webhook endpoint' className='h-full'>
      <ZCardHeader
        title='Webhook endpoint'
        action={
          <ZButton size='sm' onClick={() => setDialog({ endpoint: null })}>
            <Icons.add className='size-4' aria-hidden='true' /> Thêm endpoint
          </ZButton>
        }
      />
      <ZCardBody className='px-0 pb-2'>
        {endpoints.length === 0 ? (
          <p className='text-z-muted m-0 px-5 py-6 text-center text-[13px]'>
            Chưa có endpoint nào nhận sự kiện.
          </p>
        ) : (
          <ZTable>
            <thead>
              <tr>
                <ZTh>URL</ZTh>
                <ZTh>Sự kiện</ZTh>
                <ZTh>Trạng thái</ZTh>
                <ZTh align='right'>Thành công 24h</ZTh>
                <ZTh align='right'>
                  <span className='sr-only'>Hành động</span>
                </ZTh>
              </tr>
            </thead>
            <tbody>
              {endpoints.map((e) => {
                const status = WEBHOOK_STATUS_META[e.status];
                return (
                  <tr key={e.id}>
                    <ZTd className={cn(zText.mono, 'max-w-[280px] truncate')} title={e.url}>
                      {e.url}
                    </ZTd>
                    <ZTd className='whitespace-normal'>
                      <span className='flex flex-wrap gap-1'>
                        {e.events.map((ev) => (
                          <ZPill key={ev} className='font-mono text-[11.5px]'>
                            {ev}
                          </ZPill>
                        ))}
                      </span>
                    </ZTd>
                    <ZTd>
                      <ZPill tone={status.tone} dot>
                        {status.label}
                      </ZPill>
                    </ZTd>
                    <ZTd align='right'>
                      <ZHealth level={rateLevel(e.successRate24h)}>
                        {e.successRate24h === undefined ? '—' : formatRate(e.successRate24h)}
                      </ZHealth>
                    </ZTd>
                    <ZTd align='right'>
                      <ZButton
                        size='sm'
                        onClick={() => setDialog({ endpoint: e })}
                        aria-label={`Sửa endpoint ${e.url}`}
                      >
                        Sửa
                      </ZButton>
                    </ZTd>
                  </tr>
                );
              })}
            </tbody>
          </ZTable>
        )}
      </ZCardBody>
      {dialog && (
        <WebhookDialog
          open
          onOpenChange={(open) => !open && setDialog(null)}
          endpoint={dialog.endpoint}
          initialValues={dialog.endpoint ? toValues(dialog.endpoint) : EMPTY_VALUES}
          onSave={save}
        />
      )}
    </ZCard>
  );
}
