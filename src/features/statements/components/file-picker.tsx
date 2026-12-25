'use client';

import { Icons } from '@/components/icons';
import { zFieldClass, zText } from '@/components/zentrix/primitives';
import { cn } from '@/lib/utils';

interface FilePickerProps {
  label: string;
  accept: string;
  fileName?: string;
  onPick: (file: File | null) => void;
}

// Native input stays hidden; the styled label opens the picker
export function FilePicker({ label, accept, fileName, onPick }: FilePickerProps) {
  return (
    <div>
      <span className={zText.label}>{label}</span>
      <label
        className={cn(
          zFieldClass,
          'has-focus-visible:ring-z-primary flex cursor-pointer items-center gap-3 has-focus-visible:ring-2'
        )}
      >
        <input
          type='file'
          aria-label={label}
          accept={accept}
          onChange={(e) => {
            const file = e.target.files?.[0] ?? null;
            // Browsers report no change when the same name is picked again after a fix
            e.target.value = '';
            onPick(file);
          }}
          className='sr-only'
        />
        <Icons.upload className='text-z-muted size-4 shrink-0' />
        <span className={cn('min-w-0 flex-1 truncate text-[14px]', !fileName && 'text-z-muted')}>
          {fileName ?? 'Chưa chọn file'}
        </span>
        <span className='text-z-primary-text shrink-0 text-[13px] font-semibold'>
          {fileName ? 'Đổi file' : 'Chọn file'}
        </span>
      </label>
    </div>
  );
}
