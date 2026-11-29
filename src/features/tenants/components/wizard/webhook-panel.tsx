'use client';

import * as React from 'react';
import { toast } from 'sonner';
import { Icons } from '@/components/icons';
import { ZButton, ZPill, zFieldClass } from '@/components/zentrix/primitives';
import { cn } from '@/lib/utils';
import { CopyField } from '../shared/copy-field';
import { LABEL_CLASS } from './field-styles';
import { webhookEndpoint } from './wizard-sample';

const KEY_SUFFIX_LENGTH = 4;
const randomSuffix = () =>
  Math.random()
    .toString(16)
    .slice(2, 2 + KEY_SUFFIX_LENGTH);

export function WebhookPanel({ code }: { code: string }) {
  const [keySuffix, setKeySuffix] = React.useState('3f9a');

  const regenerate = () => {
    setKeySuffix(randomSuffix());
    toast.success('Đã tạo khoá ký mới', { description: 'Gửi lại khoá cho đội kỹ thuật của sàn.' });
  };

  return (
    <div className='border-z-line flex flex-col gap-3.5 rounded-[16px] border p-[18px]'>
      <div className='flex items-center justify-between gap-2'>
        <b>Webhook lệnh</b>
        <ZPill tone='up' dot>
          Đã nhận sự kiện thử
        </ZPill>
      </div>
      <p className='text-z-muted m-0 text-[11px]'>
        Sàn gửi mỗi lệnh đóng tới địa chỉ này, gần như tức thì.
      </p>
      <div>
        <label htmlFor='webhook-endpoint' className={LABEL_CLASS}>
          Endpoint
        </label>
        <CopyField
          id='webhook-endpoint'
          value={webhookEndpoint(code)}
          label='endpoint'
          compact
          inputClassName='text-[12.5px]'
        />
      </div>
      <div>
        <label htmlFor='webhook-key' className={LABEL_CLASS}>
          Khoá ký (HMAC)
        </label>
        <div className='flex gap-2'>
          <input
            id='webhook-key'
            readOnly
            value={`whsec_••••••••••••${keySuffix}`}
            className={cn(zFieldClass, 'text-z-text2 min-w-0 flex-1 font-mono text-[12.5px]')}
          />
          <ZButton onClick={regenerate}>
            <Icons.refresh className='size-4' /> Tạo lại
          </ZButton>
        </div>
      </div>
      <div className='bg-z-sunken border-z-line-soft rounded-[12px] border px-3.5 py-3 text-[11px]'>
        <span className='text-z-up-text font-mono'>200 OK</span>{' '}
        <span className='text-z-muted'>
          · trade.closed · ticket 1000001 · 08:40 · chữ ký hợp lệ
        </span>
      </div>
    </div>
  );
}
