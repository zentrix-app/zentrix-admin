'use client';

import { toast } from 'sonner';
import { Icons } from '@/components/icons';
import { ZButton } from '@/components/zentrix/primitives';

export function TenantHeaderActions({ code }: { code: string }) {
  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(code);
      toast.success('Đã sao chép mã sàn');
    } catch {
      toast.error('Không sao chép được mã sàn');
    }
  };

  return (
    <ZButton onClick={copyCode}>
      <Icons.zCopy size={16} /> Sao chép mã sàn
    </ZButton>
  );
}
