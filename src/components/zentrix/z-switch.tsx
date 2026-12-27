'use client';

import * as React from 'react';
import { Switch } from '@/components/ui/switch';
import { cn } from '@/lib/utils';

// Console switch (40x24 track, 18px white thumb) on top of the shadcn switch
const Z_SWITCH_CLASS =
  'relative h-6 w-10 cursor-pointer pointer-coarse:after:absolute pointer-coarse:after:-inset-2.5 border-0 p-[3px] data-[state=checked]:bg-z-primary data-[state=unchecked]:bg-z-line2 [&>span]:size-[18px] [&>span]:bg-white! [&>span]:shadow-sm [&>span]:data-[state=checked]:translate-x-4';

export function ZSwitch({ className, ...props }: React.ComponentProps<typeof Switch>) {
  return <Switch className={cn(Z_SWITCH_CLASS, className)} {...props} />;
}
