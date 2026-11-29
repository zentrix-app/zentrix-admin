'use client';

import { toast } from 'sonner';
import { Icons } from '@/components/icons';
import { ZButton, zFieldClass } from '@/components/zentrix/primitives';
import { cn } from '@/lib/utils';

interface CopyFieldProps {
  id: string;
  value: string;
  label: string;
  // Icon-only copy button for narrow cards
  compact?: boolean;
  inputClassName?: string;
}

export function CopyField({ id, value, label, compact, inputClassName }: CopyFieldProps) {
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      toast.success(`Đã sao chép ${label}`);
    } catch {
      toast.error('Không sao chép được, hãy chọn và copy thủ công');
    }
  };

  return (
    <div className='flex gap-2'>
      <input
        id={id}
        readOnly
        value={value}
        className={cn(
          zFieldClass,
          'text-z-text2 min-w-0 flex-1 font-mono text-[13px]',
          inputClassName
        )}
      />
      <ZButton onClick={copy} aria-label={compact ? `Sao chép ${label}` : undefined}>
        <Icons.zCopy size={16} />
        {!compact && 'Sao chép'}
      </ZButton>
    </div>
  );
}
