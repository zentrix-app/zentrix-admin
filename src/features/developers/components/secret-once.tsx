'use client';

import { toast } from 'sonner';
import { Icons } from '@/components/icons';
import { ZButton, ZPill, zFieldClass } from '@/components/zentrix/primitives';
import { cn } from '@/lib/utils';
import { copyText } from '../utils';

interface SecretOnceProps {
  id: string;
  label: string;
  value: string;
}

// Shows a freshly generated sample secret a single time with a copy action
export function SecretOnce({ id, label, value }: SecretOnceProps) {
  const copy = async () => {
    if (await copyText(value)) toast.success(`Đã sao chép ${label}`);
    else toast.error('Không sao chép được, hãy chọn và copy thủ công');
  };

  return (
    <div className='flex flex-col gap-2.5'>
      <div className='flex items-center justify-between gap-2'>
        <label htmlFor={id} className='text-[13px] font-medium'>
          {label}
        </label>
        <ZPill tone='warn'>Giá trị mẫu</ZPill>
      </div>
      <div className='flex gap-2'>
        <input
          id={id}
          readOnly
          value={value}
          onFocus={(e) => e.currentTarget.select()}
          className={cn(zFieldClass, 'min-w-0 flex-1 font-mono text-[12.5px]')}
        />
        <ZButton onClick={copy}>
          <Icons.zCopy size={15} aria-hidden='true' /> Sao chép
        </ZButton>
      </div>
      <div
        role='alert'
        className='bg-z-warn-soft text-z-warn-text flex items-start gap-2 rounded-lg px-3 py-2.5 text-[12px]'
      >
        <Icons.warning size={15} className='mt-px shrink-0' aria-hidden='true' />
        <span>
          Chỉ hiển thị một lần. Sau khi đóng, chỉ còn phần đầu được lưu. Đây là khoá mẫu sinh trên
          trình duyệt, không dùng được với API thật.
        </span>
      </div>
    </div>
  );
}
