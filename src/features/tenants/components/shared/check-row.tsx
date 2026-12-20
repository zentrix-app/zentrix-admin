import * as React from 'react';
import { Icons } from '@/components/icons';
import { cn } from '@/lib/utils';

interface CheckRowProps {
  done: boolean;
  children: React.ReactNode;
}

export function CheckRow({ done, children }: CheckRowProps) {
  return (
    <li className={cn('flex items-center gap-2.5 text-[12px]', !done && 'text-z-muted')}>
      <span
        className={cn(
          'inline-flex size-5 shrink-0 items-center justify-center rounded-[6px]',
          done ? 'bg-z-up-soft text-z-up' : 'bg-z-neutral-soft text-z-muted'
        )}
      >
        {done ? <Icons.zCheck size={12} strokeWidth={3} /> : <Icons.zClock size={12} />}
      </span>
      <span className='sr-only'>{done ? 'Đã đạt:' : 'Chưa đạt:'}</span>
      {children}
    </li>
  );
}
