'use client';

import * as React from 'react';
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
  const inputRef = React.useRef<HTMLInputElement>(null);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      toast.success(`Đã sao chép ${label}`);
    } catch {
      // Clipboard is missing on plain-HTTP LAN origins; leave the text selected
      inputRef.current?.select();
      toast.error('Không tự sao chép được. Nội dung đã được chọn, hãy nhấn Ctrl+C');
    }
  };

  return (
    <div className='flex gap-2'>
      <input
        ref={inputRef}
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
