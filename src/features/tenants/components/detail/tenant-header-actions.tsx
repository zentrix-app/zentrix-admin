'use client';

import Link from 'next/link';
import { toast } from 'sonner';
import { Icons } from '@/components/icons';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu';
import { ZButton } from '@/components/zentrix/primitives';
import { ADMIN_ROUTES } from '@/config/admin-nav-config';
import { SAMPLE_SUFFIX } from '../../constants';

interface TenantHeaderActionsProps {
  code: string;
  hasF0: boolean;
}

const notify = (message: string) => toast.info(message, { description: SAMPLE_SUFFIX });

export function TenantHeaderActions({ code, hasF0 }: TenantHeaderActionsProps) {
  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(code);
      toast.success('Đã sao chép mã sàn');
    } catch {
      toast.error('Không sao chép được mã sàn');
    }
  };

  return (
    <>
      <ZButton
        disabled={!hasF0}
        title={hasF0 ? undefined : 'Sàn chưa có tổng đại lý F0'}
        onClick={() => notify('Mở phiên xem như F0 trong tab mới')}
      >
        <Icons.zExternal size={16} /> Đăng nhập như F0
      </ZButton>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <ZButton aria-label='Thêm hành động'>•••</ZButton>
        </DropdownMenuTrigger>
        <DropdownMenuContent align='end' className='min-w-48'>
          <DropdownMenuItem onSelect={copyCode}>
            <Icons.zCopy size={16} /> Sao chép mã sàn
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <Link href={ADMIN_ROUTES.audit}>
              <Icons.history className='size-4' /> Xem nhật ký
            </Link>
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem variant='destructive' onSelect={() => notify('Tạm dừng sàn')}>
            <Icons.lock className='size-4' /> Tạm dừng sàn
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  );
}
