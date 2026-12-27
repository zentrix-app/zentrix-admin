'use client';

import { toast } from 'sonner';
import { Icons } from '@/components/icons';
import { zTouchText } from '@/components/zentrix/primitives';
import { cn } from '@/lib/utils';

export function CopyCodeButton({ code }: { code: string }) {
  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(code);
      toast.success('Đã sao chép mã sàn');
    } catch {
      toast.error('Không sao chép được mã sàn');
    }
  };

  return (
    <button
      type='button'
      onClick={copyCode}
      aria-label='Sao chép mã sàn'
      title='Sao chép mã sàn'
      className={cn(
        'hover:text-z-fg inline-flex cursor-pointer items-center p-0.5 align-middle',
        zTouchText
      )}
    >
      <Icons.zCopy size={14} aria-hidden='true' />
    </button>
  );
}
