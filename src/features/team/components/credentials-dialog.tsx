'use client';

import * as React from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog';
import { Checkbox } from '@/components/ui/checkbox';
import { ZButton, zText } from '@/components/zentrix/primitives';
import { CopyField } from '@/features/tenants/components/shared/copy-field';
import type { AdminCredentials } from '../api/types';

interface CredentialsDialogProps {
  credentials: AdminCredentials | null;
  onClose: () => void;
}

function Row({ id, label, value }: { id: string; label: string; value: string }) {
  return (
    <div>
      <label htmlFor={id} className={zText.label}>
        {label}
      </label>
      <CopyField id={id} value={value} label={label.toLowerCase()} />
    </div>
  );
}

function Content({ credentials, onClose }: { credentials: AdminCredentials; onClose: () => void }) {
  const [saved, setSaved] = React.useState(false);
  return (
    <>
      <DialogHeader>
        <DialogTitle className='text-[17px] font-bold'>Thông tin đăng nhập mới</DialogTitle>
        <DialogDescription className='text-z-text2 text-[13px]'>
          Dành cho {credentials.email}. Thông tin này chỉ hiện một lần, đóng cửa sổ là không xem lại
          được. Hãy gửi cho người dùng qua kênh an toàn.
        </DialogDescription>
      </DialogHeader>
      <div className='flex flex-col gap-4'>
        <Row id='cred-password' label='Mật khẩu tạm' value={credentials.temporaryPassword} />
        {credentials.totpSecret && (
          <Row
            id='cred-secret'
            label='Mã khoá cho ứng dụng xác thực'
            value={credentials.totpSecret}
          />
        )}
        <Row id='cred-uri' label='Đường dẫn cài mã 2 lớp' value={credentials.totpUri} />
        <p className='text-z-muted m-0 text-[12px]'>
          Người dùng mở Google Authenticator hoặc ứng dụng tương tự, chọn nhập mã khoá thủ công rồi
          dán mã khoá ở trên. Sau lần đăng nhập đầu nên đổi mật khẩu ngay.
        </p>
        <div className='flex items-center gap-2.5'>
          <Checkbox
            id='cred-saved'
            checked={saved}
            onCheckedChange={(on) => setSaved(on === true)}
          />
          <label htmlFor='cred-saved' className='text-[13px]'>
            Tôi đã lưu lại thông tin này
          </label>
        </div>
      </div>
      <DialogFooter>
        <ZButton variant='primary' disabled={!saved} onClick={onClose}>
          Đóng
        </ZButton>
      </DialogFooter>
    </>
  );
}

// One-time secrets live only in this dialog's props; clicking outside must not lose them
export function CredentialsDialog({ credentials, onClose }: CredentialsDialogProps) {
  return (
    <Dialog open={!!credentials}>
      <DialogContent className='bg-z-surface border-z-card-line text-z-fg shadow-z-pop max-h-[90vh] gap-5 overflow-y-auto rounded-[20px] p-6 sm:max-w-[520px] max-[520px]:p-5 [&>button]:hidden'>
        {credentials && <Content credentials={credentials} onClose={onClose} />}
      </DialogContent>
    </Dialog>
  );
}
