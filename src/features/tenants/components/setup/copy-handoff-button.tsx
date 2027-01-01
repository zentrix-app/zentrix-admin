'use client';

import { toast } from 'sonner';
import { Icons } from '@/components/icons';
import { ZButton } from '@/components/zentrix/primitives';
import type { TenantConnectionDto } from '../../api/connection';
import { useBrokerUrl } from '../../broker-url';
import { handoffText } from '../../utils/handoff';

interface CopyHandoffButtonProps {
  tenantName: string;
  connection: TenantConnectionDto;
}

export function CopyHandoffButton({ tenantName, connection }: CopyHandoffButtonProps) {
  const brokerUrl = useBrokerUrl();
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(handoffText(tenantName, connection, brokerUrl));
      toast.success('Đã sao chép thông tin gửi sàn');
    } catch {
      toast.error('Không tự sao chép được, hãy chép từng ô ở mục Kết nối');
    }
  };
  return (
    <ZButton size='sm' onClick={copy}>
      <Icons.zCopy size={16} /> Sao chép thông tin gửi sàn
    </ZButton>
  );
}
