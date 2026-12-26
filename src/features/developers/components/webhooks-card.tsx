'use client';

import * as React from 'react';
import { toast } from 'sonner';
import { Icons } from '@/components/icons';
import {
  ZButton,
  ZCard,
  ZCardBody,
  ZCardHeader,
  ZTable,
  ZTh
} from '@/components/zentrix/primitives';
import { ZConfirm } from '@/components/zentrix/z-confirm';
import {
  useDeleteEndpoint,
  useRotateSecret,
  useTestEndpoint,
  useWebhookEndpoints
} from '../api/queries';
import { DeliveryStatus, type WebhookEndpointDto } from '../api/types';
import { developerErrorText } from '../utils';
import { QueryBody } from './query-body';
import { SecretOnceDialog } from './secret-once-dialog';
import { WebhookDialog } from './webhook-dialog';
import { WebhookAction, WebhookRow } from './webhook-row';

interface Pending {
  action: WebhookAction;
  endpoint: WebhookEndpointDto;
}

export function WebhooksCard({ tenantId }: { tenantId: string }) {
  const endpoints = useWebhookEndpoints(tenantId);
  const rotate = useRotateSecret(tenantId);
  const remove = useDeleteEndpoint(tenantId);
  const test = useTestEndpoint(tenantId);
  const [adding, setAdding] = React.useState(false);
  const [pending, setPending] = React.useState<Pending | null>(null);
  // Lives only here until the admin confirms it is saved
  const [secret, setSecret] = React.useState<string | null>(null);
  const close = () => setPending(null);

  const sendTest = async (endpoint: WebhookEndpointDto) => {
    try {
      const result = await test.mutateAsync(endpoint.id);
      if (result.status === DeliveryStatus.DELIVERED) {
        toast.success(`Sàn đã nhận sự kiện thử (HTTP ${result.httpStatus})`);
      } else {
        toast.error('Sàn không nhận được sự kiện thử', {
          description: result.error ?? (result.httpStatus && `HTTP ${result.httpStatus}`)
        });
      }
    } catch (err) {
      toast.error(developerErrorText(err, 'Chưa gửi thử được'));
    }
  };

  const run = async (work: () => Promise<void>, failed: string) => {
    try {
      await work();
    } catch (err) {
      toast.error(developerErrorText(err, failed));
    }
    close();
  };

  const openAction = (action: WebhookAction, endpoint: WebhookEndpointDto) =>
    action === WebhookAction.TEST ? void sendTest(endpoint) : setPending({ action, endpoint });

  return (
    <ZCard aria-label='Webhook'>
      <ZCardHeader
        title='Webhook gửi tới sàn'
        subtitle='Khác với webhook lệnh ở mục Kết nối, là nơi sàn gửi dữ liệu cho Zentrix'
        action={
          <ZButton size='sm' onClick={() => setAdding(true)}>
            <Icons.add aria-hidden='true' /> Thêm endpoint
          </ZButton>
        }
      />
      <ZCardBody className='px-0 pb-2 max-[760px]:px-0'>
        <QueryBody
          query={endpoints}
          errorTitle='Không tải được webhook'
          empty={!endpoints.data?.length && 'Chưa có endpoint nào nhận sự kiện.'}
        >
          <ZTable>
            <thead>
              <tr>
                <ZTh>Địa chỉ nhận</ZTh>
                <ZTh>Sự kiện</ZTh>
                <ZTh>Trạng thái</ZTh>
                <ZTh align='right'>Thành công 24h</ZTh>
                <ZTh>Khoá ký từ</ZTh>
                <ZTh align='right'>
                  <span className='sr-only'>Thao tác</span>
                </ZTh>
              </tr>
            </thead>
            <tbody>
              {endpoints.data?.map((e) => (
                <WebhookRow
                  key={e.id}
                  endpoint={e}
                  testing={test.isPending && test.variables === e.id}
                  onAction={openAction}
                />
              ))}
            </tbody>
          </ZTable>
        </QueryBody>
      </ZCardBody>
      {(adding || pending?.action === WebhookAction.EDIT) && (
        <WebhookDialog
          tenantId={tenantId}
          endpoint={adding ? undefined : pending?.endpoint}
          onClose={() => {
            setAdding(false);
            close();
          }}
          onCreated={(value) => {
            setAdding(false);
            setSecret(value);
          }}
        />
      )}
      {secret && (
        <SecretOnceDialog
          title='Khoá ký webhook'
          subtitle='Sàn dùng để kiểm tra header X-Zentrix-Signature'
          label='khoá ký'
          value={secret}
          note='Nếu mất, phải đổi khoá mới.'
          onClose={() => setSecret(null)}
        />
      )}
      <ZConfirm
        open={pending?.action === WebhookAction.ROTATE}
        onOpenChange={(open) => !open && close()}
        title='Đổi khoá ký?'
        description='Khoá đang dùng hết hiệu lực ngay. Sàn sẽ thấy chữ ký sai cho tới khi cập nhật khoá mới.'
        confirmLabel='Đổi khoá'
        pending={rotate.isPending}
        onConfirm={() =>
          void run(
            async () => setSecret(await rotate.mutateAsync(pending?.endpoint.id ?? '')),
            'Chưa đổi được khoá ký'
          )
        }
      />
      <ZConfirm
        open={pending?.action === WebhookAction.DELETE}
        onOpenChange={(open) => !open && close()}
        title='Xoá endpoint?'
        description={
          <>
            Zentrix ngừng gửi sự kiện tới{' '}
            <span className='font-mono break-all'>{pending?.endpoint.url}</span>, kể cả các lần đang
            chờ gửi lại. Nếu chỉ muốn tạm dừng, hãy bấm Sửa rồi tắt.
          </>
        }
        confirmLabel='Xoá endpoint'
        pending={remove.isPending}
        onConfirm={() =>
          void run(async () => {
            await remove.mutateAsync(pending?.endpoint.id ?? '');
            toast.success('Đã xoá endpoint');
          }, 'Chưa xoá được endpoint')
        }
      />
    </ZCard>
  );
}
