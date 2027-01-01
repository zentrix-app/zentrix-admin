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
  zText,
  zTextCol
} from '@/components/zentrix/primitives';
import { ZConfirm } from '@/components/zentrix/z-confirm';
import { formatAuditTime } from '@/features/team/utils/audit-format';
import { formatReportDay } from '@/lib/report-day';
import { useApiKeys, useRevokeKey } from '../api/queries';
import { ApiKeyStatus, type ApiKeyDto } from '../api/types';
import { API_KEY_STATUS_META } from '../constants';
import { developerErrorText } from '../utils';
import { CreateKeyDialog } from './create-key-dialog';
import { QueryBody } from './query-body';
import { SecretOnceDialog } from './secret-once-dialog';

const NEVER_USED = 'Chưa dùng';

function KeyRow({ apiKey, onRevoke }: { apiKey: ApiKeyDto; onRevoke: () => void }) {
  const status = API_KEY_STATUS_META[apiKey.status];
  const revoked = apiKey.status === ApiKeyStatus.REVOKED;
  return (
    <tr className={revoked ? 'text-z-muted' : undefined}>
      <ZTd className='max-w-[220px] truncate font-medium' title={apiKey.name}>
        {apiKey.name}
      </ZTd>
      <ZTd className={zText.mono}>{apiKey.prefix}…</ZTd>
      <ZTd className='min-w-[220px] whitespace-normal'>
        <span className='flex flex-wrap gap-1'>
          {apiKey.scopes.map((s) => (
            <ZPill key={s} className='font-mono text-[11.5px]'>
              {s}
            </ZPill>
          ))}
        </span>
      </ZTd>
      <ZTd className='text-[13px]'>{formatReportDay(apiKey.createdAt)}</ZTd>
      <ZTd className='text-[13px]'>
        {apiKey.lastUsedAt ? formatAuditTime(apiKey.lastUsedAt) : NEVER_USED}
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

export function ApiKeysCard({ tenantId }: { tenantId: string }) {
  const keys = useApiKeys(tenantId);
  const revoke = useRevokeKey(tenantId);
  const [creating, setCreating] = React.useState(false);
  // Lives only here until the admin confirms it is saved
  const [secret, setSecret] = React.useState<string | null>(null);
  const [revoking, setRevoking] = React.useState<ApiKeyDto | null>(null);

  const confirmRevoke = async () => {
    if (!revoking) return;
    try {
      await revoke.mutateAsync(revoking.id);
      toast.success(`Đã thu hồi khoá ${revoking.name}`);
    } catch (err) {
      toast.error(developerErrorText(err, 'Chưa thu hồi được khoá'));
    }
    setRevoking(null);
  };

  return (
    <ZCard aria-label='API key'>
      <ZCardHeader
        title='API key'
        subtitle='Hệ thống của sàn dùng khoá này để đọc dữ liệu của chính sàn. Khoá không chuyển được tiền.'
        action={
          <ZButton size='sm' variant='primary' onClick={() => setCreating(true)}>
            <Icons.add aria-hidden='true' /> Tạo API key
          </ZButton>
        }
      />
      <ZCardBody className='px-0 pb-2 max-[760px]:px-0'>
        <QueryBody
          query={keys}
          errorTitle='Không tải được API key'
          empty={!keys.data?.length && 'Chưa có API key nào.'}
        >
          <ZTable>
            <thead>
              <tr>
                <ZTh className={zTextCol}>Tên</ZTh>
                <ZTh>Khoá</ZTh>
                <ZTh>Quyền</ZTh>
                <ZTh>Tạo</ZTh>
                <ZTh>Dùng lần cuối</ZTh>
                <ZTh>Trạng thái</ZTh>
                <ZTh align='right'>
                  <span className='sr-only'>Thao tác</span>
                </ZTh>
              </tr>
            </thead>
            <tbody>
              {keys.data?.map((k) => (
                <KeyRow key={k.id} apiKey={k} onRevoke={() => setRevoking(k)} />
              ))}
            </tbody>
          </ZTable>
        </QueryBody>
      </ZCardBody>
      {creating && (
        <CreateKeyDialog
          tenantId={tenantId}
          onClose={() => setCreating(false)}
          onCreated={(value) => {
            setCreating(false);
            setSecret(value);
          }}
        />
      )}
      {secret && (
        <SecretOnceDialog
          title='API key đã tạo'
          subtitle='Dùng trong header Authorization: Bearer'
          label='API key'
          value={secret}
          note='Nếu mất, hãy thu hồi và tạo khoá khác.'
          onClose={() => setSecret(null)}
        />
      )}
      <ZConfirm
        open={!!revoking}
        onOpenChange={(open) => !open && setRevoking(null)}
        title={`Thu hồi khoá ${revoking?.name ?? ''}?`}
        description='Mọi yêu cầu dùng khoá này bị từ chối ngay và không khôi phục lại được.'
        confirmLabel='Thu hồi khoá'
        pending={revoke.isPending}
        onConfirm={() => void confirmRevoke()}
      />
    </ZCard>
  );
}
