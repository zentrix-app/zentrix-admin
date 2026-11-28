import * as React from 'react';
import { cn } from '@/lib/utils';

interface LogoProps {
  className?: string;
  showText?: boolean;
}

export function Logo({ className, showText = true }: LogoProps) {
  return (
    <div className={cn('flex items-center gap-2.5 select-none', className)}>
      <div className='size-8 rounded-xl bg-gradient-to-br from-emerald-400 via-primary to-cyan-500 p-[1.5px] shadow-md shadow-primary/20 shrink-0'>
        <div className='w-full h-full bg-background rounded-[10px] flex items-center justify-center overflow-hidden'>
          <svg
            className='size-4.5 text-primary'
            viewBox='0 0 32 32'
            fill='none'
            xmlns='http://www.w3.org/2000/svg'
          >
            <path
              d='M7 8.5h18a1 1 0 0 1 .8 1.6L12.5 22H25a1 1 0 1 1 0 2H7a1 1 0 0 1-.8-1.6L19.5 10.5H7a1 1 0 0 1 0-2z'
              fill='currentColor'
            />
          </svg>
        </div>
      </div>
      {showText && (
        <div className='flex flex-col leading-none'>
          <span className='font-black text-sm tracking-tight uppercase text-foreground'>
            ZENTRIX
          </span>
          <span className='text-[9px] font-mono font-bold text-primary tracking-wider mt-0.5'>
            ADMIN
          </span>
        </div>
      )}
    </div>
  );
}

export default Logo;
