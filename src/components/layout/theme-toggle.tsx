'use client';

import * as React from 'react';
import { useTheme } from 'next-themes';
import { Icons } from '@/components/icons';
import { cn } from '@/lib/utils';

interface ThemeToggleProps {
  className?: string;
}

const emptySubscribe = () => () => {};

export function ThemeToggle({ className }: ThemeToggleProps) {
  const { theme, setTheme, resolvedTheme } = useTheme();
  const mounted = React.useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const current = resolvedTheme || theme;
  // Theme is only known on the client; render the default label until mounted
  const isLight = mounted && current === 'light';

  const toggleTheme = () => {
    setTheme(isLight ? 'dark' : 'light');
  };

  return (
    <button
      type='button'
      onClick={toggleTheme}
      aria-label={isLight ? 'Chuyển sang Dark Theme' : 'Chuyển sang Light Theme'}
      title={isLight ? 'Chuyển sang Dark Theme' : 'Chuyển sang Light Theme'}
      className={cn(
        'border-z-line bg-z-surface text-z-text2 hover:bg-z-hover hover:text-z-fg inline-flex size-[34px] pointer-coarse:size-11 shrink-0 cursor-pointer items-center justify-center rounded-xl border transition-colors',
        className
      )}
    >
      <span className='relative flex h-4 w-4 items-center justify-center'>
        {mounted ? (
          isLight ? (
            <Icons.zSun className='h-4 w-4 transition-transform duration-300' />
          ) : (
            <Icons.zMoon className='h-4 w-4 transition-transform duration-300' />
          )
        ) : (
          <Icons.zMoon className='h-4 w-4 opacity-0' />
        )}
      </span>
    </button>
  );
}

export default ThemeToggle;
