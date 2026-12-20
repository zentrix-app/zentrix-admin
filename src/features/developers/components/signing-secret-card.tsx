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
  zFieldClass
} from '@/components/zentrix/primitives';
import { formatDate } from '@/features/tenants/utils/format';
import { cn } from '@/lib/utils';
import type { SigningSecretDto } from '../api/types';
import { SAMPLE_NOTE, SIGNING_SECRET_PREFIX } from '../constants';
import { generateSampleSecret, maskTail } from '../utils';
import { ConfirmDialog } from './confirm-dialog';
import { SecretOnce } from './secret-once';

const TAIL_CHARS = 4;

export function SigningSecretCard({ initial }: { initial: SigningSecretDto | null }) {
  const [tail, setTail] = React.useState(initial?.tail ?? '');
  const [revealed, setRevealed] = React.useState<string | null>(null);
  const [rotated, setRotated] = React.useState<string | null>(null);
  const [confirmOpen, setConfirmOpen] = React.useState(false);

  // Real secrets come from the backend; this reveals a sample with the same tail
  const toggleReveal = () =>
    setRevealed((prev) =>
      prev ? null : generateSampleSecret(SIGNING_SECRET_PREFIX).slice(0, -TAIL_CHARS) + tail
    );

  const rotate = () => {
    const next = generateSampleSecret(SIGNING_SECRET_PREFIX);
    setTail(next.slice(-TAIL_CHARS));
    setRevealed(null);
    setRotated(next);
    setConfirmOpen(false);
    toast.success('Đã tạo signing secret mẫu mới', { description: SAMPLE_NOTE });
  };

  return (
    <ZCard aria-label='Signing secret' className='h-full'>
      <ZCardHeader title='Signing secret' action={<ZPill tone='warn'>Mẫu</ZPill>} />
      <ZCardBody className='gap-3'>
        <p className='text-z-muted m-0 text-[13px]'>
          Dùng để xác minh header <span className='font-mono'>X-Zentrix-Signature</span> trên mọi
          webhook.
        </p>
        {rotated && <SecretOnce id='rotated-secret' label='Secret mới' value={rotated} />}
        {!rotated && !tail && (
          <p className='text-z-muted m-0 text-[13px]'>Sàn chưa có signing secret.</p>
        )}
        {!rotated && tail && (
          <div className='flex gap-2'>
            <input
              readOnly
              aria-label='Signing secret'
              value={revealed ?? maskTail(SIGNING_SECRET_PREFIX, tail)}
              className={cn(zFieldClass, 'min-w-0 flex-1 font-mono text-[12.5px]')}
            />
            <ZButton
              onClick={toggleReveal}
              aria-pressed={!!revealed}
              aria-label={revealed ? 'Ẩn secret' : 'Hiện secret mẫu'}
            >
              {revealed ? <Icons.eyeOff size={15} /> : <Icons.lock size={15} />}
            </ZButton>
          </div>
        )}
        {initial && (
          <div className='text-z-muted text-[12px]'>
            Xoay lần cuối {formatDate(initial.rotatedAt)}
          </div>
        )}
        <div className='mt-auto flex gap-2'>
          {rotated && (
            <ZButton size='sm' variant='primary' onClick={() => setRotated(null)}>
              Tôi đã lưu secret
            </ZButton>
          )}
          <ZButton size='sm' onClick={() => (tail ? setConfirmOpen(true) : rotate())}>
            <Icons.refresh className='size-3.5' aria-hidden='true' />
            {tail ? 'Xoay secret' : 'Tạo secret'}
          </ZButton>
        </div>
      </ZCardBody>
      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title='Xoay signing secret?'
        description='Secret cũ hết hiệu lực ngay. Backend của sàn phải cập nhật secret mới, nếu không mọi webhook sẽ bị từ chối khi xác minh.'
        confirmLabel='Xoay secret'
        onConfirm={rotate}
        danger
      />
    </ZCard>
  );
}
