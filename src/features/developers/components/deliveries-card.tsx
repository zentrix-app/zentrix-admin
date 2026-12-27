'use client';

import * as React from 'react';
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
import { ZPager } from '@/components/zentrix/z-pager';
import { ZFilterSelect } from '@/components/zentrix/z-filter-select';
import { formatAuditTime } from '@/features/team/utils/audit-format';
import { formatAmount } from '@/lib/format-number';
import { cn } from '@/lib/utils';
import { useRetryDelivery, useWebhookDeliveries, useWebhookEndpoints } from '../api/queries';
import { DeliveryStatus, type WebhookDeliveryDto } from '../api/types';
import { DELIVERY_STATUS_META } from '../constants';
import { developerErrorText, liveEndpointId } from '../utils';
import { QueryBody } from './query-body';

const EMPTY_CELL = '—';

interface DeliveryRowProps {
  delivery: WebhookDeliveryDto;
  // Absent until the endpoints are loaded; the backend leaves out deliveries of deleted ones
  url?: string;
  retrying: boolean;
  onRetry: () => void;
}

function DeliveryRow({ delivery: d, url, retrying, onRetry }: DeliveryRowProps) {
  const status = DELIVERY_STATUS_META[d.status];
  return (
    <tr>
      <ZTd className='text-z-muted text-[12px]'>{formatAuditTime(d.createdAt)}</ZTd>
      <ZTd className={zText.mono}>{d.event}</ZTd>
      <ZTd className={cn(zText.mono, 'text-z-muted max-w-[260px] truncate')} title={url}>
        {url ?? EMPTY_CELL}
      </ZTd>
      <ZTd className='max-w-[280px] whitespace-normal'>
        <ZPill tone={status.tone} dot>
          {status.label}
          {d.httpStatus ? ` · ${d.httpStatus}` : ''}
        </ZPill>
        {d.error && <div className='text-z-text2 mt-1 text-[11px] break-words'>{d.error}</div>}
      </ZTd>
      <ZTd align='right'>{d.attempts}</ZTd>
      <ZTd align='right'>
        {d.latencyMs === undefined ? EMPTY_CELL : `${formatAmount(d.latencyMs, 0)} ms`}
      </ZTd>
      <ZTd align='right'>
        {d.status === DeliveryStatus.FAILED && (
          <ZButton size='sm' onClick={onRetry} disabled={retrying}>
            <Icons.refresh className={cn(retrying && 'animate-spin')} aria-hidden='true' /> Gửi lại
          </ZButton>
        )}
      </ZTd>
    </tr>
  );
}

export function DeliveriesCard({ tenantId }: { tenantId: string }) {
  const [picked, setPicked] = React.useState<string>();
  const [page, setPage] = React.useState(1);
  const { data: endpoints = [] } = useWebhookEndpoints(tenantId);
  const endpointId = liveEndpointId(endpoints, picked);
  const deliveries = useWebhookDeliveries(tenantId, endpointId, page);
  const retry = useRetryDelivery(tenantId);
  const urlById = new Map(endpoints.map((e) => [e.id, e.url]));
  const { data } = deliveries;

  const resend = async (id: string) => {
    try {
      await retry.mutateAsync(id);
      toast.success('Đã xếp lịch gửi lại');
    } catch (err) {
      toast.error(developerErrorText(err, 'Chưa gửi lại được'));
    }
  };

  // Nothing was ever sent and there is nowhere to send to
  if (data?.total === 0 && !endpoints.length) return null;

  return (
    <ZCard aria-label='Lịch sử gửi webhook'>
      <ZCardHeader
        title='Lịch sử gửi webhook'
        subtitle='Lần gửi lỗi được tự gửi lại trong khoảng 15 giờ trước khi dừng'
        action={
          endpoints.length > 1 && (
            <ZFilterSelect
              ariaLabel='Lọc theo endpoint'
              anyLabel='Mọi endpoint'
              value={endpointId}
              onValueChange={(next) => {
                setPicked(next);
                setPage(1);
              }}
              options={endpoints.map((e) => ({ value: e.id, label: e.url }))}
              className='w-[260px] max-[760px]:w-full'
            />
          )
        }
      />
      <ZCardBody className='px-0 pb-0 max-[760px]:px-0 max-[760px]:pb-0'>
        <QueryBody
          query={deliveries}
          errorTitle='Không tải được lịch sử gửi'
          empty={!data?.items.length && 'Chưa có lần gửi nào.'}
        >
          <ZTable>
            <thead>
              <tr>
                <ZTh>Lúc</ZTh>
                <ZTh>Sự kiện</ZTh>
                <ZTh>Địa chỉ nhận</ZTh>
                <ZTh>Kết quả</ZTh>
                <ZTh align='right'>Số lần gửi</ZTh>
                <ZTh align='right'>Độ trễ</ZTh>
                <ZTh align='right'>
                  <span className='sr-only'>Thao tác</span>
                </ZTh>
              </tr>
            </thead>
            <tbody>
              {data?.items.map((d) => (
                <DeliveryRow
                  key={d.id}
                  delivery={d}
                  url={urlById.get(d.endpointId)}
                  retrying={retry.isPending && retry.variables === d.id}
                  onRetry={() => void resend(d.id)}
                />
              ))}
            </tbody>
          </ZTable>
          {data && (
            <ZPager
              page={data.page}
              totalPages={data.totalPages}
              total={data.total}
              noun='lần gửi'
              disabled={deliveries.isPlaceholderData}
              onPageChange={setPage}
            />
          )}
        </QueryBody>
      </ZCardBody>
    </ZCard>
  );
}
