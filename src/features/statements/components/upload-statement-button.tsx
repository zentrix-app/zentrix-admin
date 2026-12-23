'use client';

import { Icons } from '@/components/icons';
import { ZButton } from '@/components/zentrix/primitives';
import { useCurrentAdmin } from '@/features/team/hooks/use-current-admin';
import { UPLOAD_SUPER_ADMIN_ONLY } from '../constants';

interface UploadStatementButtonProps {
  onClick: () => void;
  disabled?: boolean;
  size?: 'sm';
}

// An uploaded file credits balances, so only super admins may send one; the backend enforces it
export function UploadStatementButton({ onClick, disabled, size }: UploadStatementButtonProps) {
  const { admin, isSuperAdmin } = useCurrentAdmin();
  if (admin && !isSuperAdmin) {
    return (
      <span className='text-z-muted flex items-center gap-1.5 text-[12px]'>
        <Icons.lock className='size-3.5 shrink-0' aria-hidden='true' />
        {UPLOAD_SUPER_ADMIN_ONLY}
      </span>
    );
  }
  return (
    <ZButton size={size} onClick={onClick} disabled={disabled || !isSuperAdmin}>
      <Icons.upload /> Tải sao kê lên
    </ZButton>
  );
}
