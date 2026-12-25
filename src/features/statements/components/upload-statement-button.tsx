'use client';

import { Icons } from '@/components/icons';
import { ZButton } from '@/components/zentrix/primitives';
import { Capability } from '@/features/team/capabilities';
import { useCurrentAdmin } from '@/features/team/hooks/use-current-admin';
import { UPLOAD_SUPER_ADMIN_ONLY } from '../constants';

interface UploadStatementButtonProps {
  onClick: () => void;
  disabled?: boolean;
  size?: 'sm';
}

// An uploaded file credits balances, so only super admins may send one; the backend enforces it
export function UploadStatementButton({ onClick, disabled, size }: UploadStatementButtonProps) {
  const { admin, can } = useCurrentAdmin();
  const allowed = can(Capability.UPLOAD_STATEMENT);
  // A broker's own account sends its files for approval instead
  if (can(Capability.SUBMIT_STATEMENT)) return null;
  if (admin && !allowed) {
    return (
      <span className='text-z-muted flex items-center gap-1.5 text-[12px]'>
        <Icons.lock className='size-3.5 shrink-0' aria-hidden='true' />
        {UPLOAD_SUPER_ADMIN_ONLY}
      </span>
    );
  }
  return (
    <ZButton size={size} onClick={onClick} disabled={disabled || !allowed}>
      <Icons.upload /> Tải sao kê lên
    </ZButton>
  );
}
