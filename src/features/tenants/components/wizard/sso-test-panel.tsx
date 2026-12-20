'use client';

import * as React from 'react';
import { toast } from 'sonner';
import { Icons } from '@/components/icons';
import { ZButton } from '@/components/zentrix/primitives';
import { CheckRow } from '../shared/check-row';
import { SAMPLE_TEST_DELAY_MS } from './wizard-sample';

interface SsoTestPanelProps {
  issuerOk: boolean;
  hasSecret: boolean;
  tested: boolean;
  onPassed: () => void;
}

export function SsoTestPanel({ issuerOk, hasSecret, tested, onPassed }: SsoTestPanelProps) {
  const [running, setRunning] = React.useState(false);

  const run = () => {
    setRunning(true);
    window.setTimeout(() => {
      setRunning(false);
      onPassed();
      toast.success('Đăng nhập thử thành công', { description: 'Kết quả mô phỏng cho bản mẫu.' });
    }, SAMPLE_TEST_DELAY_MS);
  };

  return (
    <div className='border-z-line overflow-hidden rounded-[16px] border'>
      <div className='bg-z-sunken flex flex-wrap items-center justify-between gap-3 px-4 py-3.5'>
        <div>
          <div className='font-semibold'>Kiểm tra kết nối</div>
          <div className='text-z-muted text-[11px]'>Đăng nhập thử bằng tài khoản test của sàn</div>
        </div>
        <div className='flex items-center gap-2.5'>
          {!hasSecret && <span className='text-z-warn-text text-[11px]'>Cần Client secret</span>}
          <ZButton onClick={run} disabled={!hasSecret || running}>
            {running ? (
              <Icons.refresh className='size-4 animate-spin' />
            ) : (
              <Icons.zCheck size={13} strokeWidth={3} />
            )}{' '}
            Chạy thử
          </ZButton>
        </div>
      </div>
      <ul className='m-0 flex list-none flex-col gap-2.5 px-4 py-3.5' aria-live='polite'>
        <CheckRow done={issuerOk}>Issuer phản hồi đúng định dạng</CheckRow>
        <CheckRow done={tested}>Đổi mã lấy token</CheckRow>
        <CheckRow done={tested}>Đọc được mã khách từ token</CheckRow>
      </ul>
    </div>
  );
}
