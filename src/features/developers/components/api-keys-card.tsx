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
import { ApiKeyStatus, type ApiKeyDto } from '../api/types';
import { API_KEY_STATUS_META, SAMPLE_NOTE } from '../constants';
import { formatDateTime } from '../utils';
import { ConfirmDialog } from './confirm-dialog';
import { CreateKeyDialog } from './create-key-dialog';

const NEVER_USED = 'Chưa dùng';

interface ApiKeysCardProps {
  tenantCode: string;
  initialKeys: ApiKeyDto[];
}

function KeyRow({ apiKey, onRevoke }: { apiKey: ApiKeyDto; onRevoke: () => void }) {
  const status = API_KEY_STATUS_META[apiKey.status];
  const revoked = apiKey.status === ApiKeyStatus.REVOKED;
  return (
    <tr className={revoked ? 'text-z-muted' : undefined}>
      <ZTd className='font-medium'>{apiKey.name}</ZTd>
      <ZTd className={zText.mono}>{apiKey.prefix}…</ZTd>
      <ZTd className='whitespace-normal'>
        <span className='flex flex-wrap gap-1'>
          {apiKey.scopes.map((s) => (
            <ZPill key={s} className='font-mono text-[11.5px]'>
              {s}
            </ZPill>
          ))}
        </span>
      </ZTd>
      <ZTd className='text-[13px]'>{formatDateTime(apiKey.createdAt)}</ZTd>
      <ZTd className='text-[13px]'>
        {apiKey.lastUsedAt ? formatDateTime(apiKey.lastUsedAt) : NEVER_USED}
      </ZTd>
      <ZTd>
        <ZPill tone={status.tone} dot>
          {status.label}
        </ZPill>
      </ZTd>
      <ZTd align='right'>
        {!revoked && (
          <ZButton size='sm' onClick={onRevoke} aria-label={`Thu hồi khoá ${apiKey.name}`}>
            Thu hồi
          </ZButton>
        )}
      </ZTd>
    </tr>
  );
}

export function ApiKeysCard({ tenantCode, initialKeys }: ApiKeysCardProps) {
  const [keys, setKeys] = React.useState(initialKeys);
  const [createOpen, setCreateOpen] = React.useState(false);
  const [revoking, setRevoking] = React.useState<ApiKeyDto | null>(null);

  const revoke = () => {
    if (!revoking) return;
    const id = revoking.id;
    setKeys((prev) => prev.map((k) => (k.id === id ? { ...k, status: ApiKeyStatus.REVOKED } : k)));
    toast.success(`Đã thu hồi ${revoking.name} trên giao diện`, { description: SAMPLE_NOTE });
    setRevoking(null);
  };

  return (
    <ZCard aria-label='API key'>
      <ZCardHeader
        title={
          <>
            API key
            <span className='text-z-muted mt-0.5 block text-[12px] font-normal'>
              Backend của sàn dùng khoá này để gọi Zentrix API
            </span>
          </>
        }
        action={
          <ZButton size='sm' variant='primary' onClick={() => setCreateOpen(true)}>
            <Icons.add className='size-4' aria-hidden='true' /> Tạo API key
          </ZButton>
        }
      />
      <ZCardBody className='px-0 pb-2'>
        {keys.length === 0 ? (
          <p className='text-z-muted m-0 px-5 py-6 text-center text-[13px]'>Chưa có API key nào.</p>
        ) : (
          <ZTable>
            <thead>
              <tr>
                <ZTh>Tên</ZTh>
                <ZTh>Khoá</ZTh>
                <ZTh>Quyền</ZTh>
                <ZTh>Tạo</ZTh>
                <ZTh>Dùng lần cuối</ZTh>
                <ZTh>Trạng thái</ZTh>
                <ZTh align='right'>
                  <span className='sr-only'>Hành động</span>
                </ZTh>
              </tr>
            </thead>
            <tbody>
              {keys.map((k) => (
                <KeyRow key={k.id} apiKey={k} onRevoke={() => setRevoking(k)} />
              ))}
            </tbody>
          </ZTable>
        )}
      </ZCardBody>
      <CreateKeyDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        tenantCode={tenantCode}
        onCreated={(key) => setKeys((prev) => [key, ...prev])}
      />
      <ConfirmDialog
        open={!!revoking}
        onOpenChange={(open) => !open && setRevoking(null)}
        title='Thu hồi API key?'
        description={
          <>
            Mọi request dùng khoá <span className='font-mono'>{revoking?.prefix}…</span> sẽ bị từ
            chối ngay. Không thể hoàn tác.
          </>
        }
        confirmLabel='Thu hồi khoá'
        onConfirm={revoke}
        danger
      />
    </ZCard>
  );
}
