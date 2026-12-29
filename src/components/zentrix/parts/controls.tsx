import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';

import { cn } from '@/lib/utils';

/* ---------- Button ---------- */

export const zButtonVariants = cva(
  'inline-flex cursor-pointer items-center justify-center gap-2 border font-semibold whitespace-nowrap transition-[color,background-color,border-color,opacity,transform] duration-150 active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-z-primary disabled:pointer-events-none disabled:opacity-50',
  {
    variants: {
      variant: {
        default: 'border-z-line2 bg-z-surface text-z-fg hover:bg-z-hover hover:text-z-fg',
        primary:
          'border-transparent bg-z-primary text-z-on-primary hover:text-z-on-primary hover:opacity-90',
        // Teal-tinted secondary action
        soft: 'border-transparent bg-z-primary-soft text-z-primary-text hover:bg-z-primary-line/40 hover:text-z-primary-text',
        ghost:
          'border-transparent bg-transparent text-z-text2 hover:bg-z-hover hover:text-z-fg [&_svg]:text-z-muted'
      },
      size: {
        sm: 'h-8 rounded-[10px] px-3 text-[13px] pointer-coarse:h-11 pointer-coarse:min-w-11 [&_svg]:size-4',
        md: 'h-10 rounded-xl px-4 text-sm pointer-coarse:h-11 [&_svg]:size-4',
        lg: 'h-12 rounded-[14px] px-5 text-[15px] [&_svg]:size-[18px]'
      }
    },
    defaultVariants: { variant: 'default', size: 'md' }
  }
);

export interface ZButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof zButtonVariants> {
  asChild?: boolean;
}

export function ZButton({ variant, size, asChild, className, type, ...props }: ZButtonProps) {
  const Comp = asChild ? Slot : 'button';
  return (
    <Comp
      type={asChild ? undefined : (type ?? 'button')}
      className={cn(zButtonVariants({ variant, size }), className)}
      {...props}
    />
  );
}

/* ---------- Icon button (topbar) ---------- */

export function ZIconButton({
  className,
  type,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type={type ?? 'button'}
      className={cn(
        'border-z-line bg-z-surface text-z-text2 hover:bg-z-hover hover:text-z-fg relative inline-flex size-10 pointer-coarse:size-11 cursor-pointer items-center justify-center rounded-xl border',
        className
      )}
      {...props}
    />
  );
}

/* ---------- Form field ---------- */

export const zFieldClass =
  'h-11 w-full rounded-xl border border-z-line2 bg-z-sunken px-3.5 text-[15px] text-z-fg placeholder:text-z-ph focus-visible:outline-2 focus-visible:outline-z-primary aria-invalid:border-z-down aria-invalid:focus-visible:outline-z-down disabled:cursor-not-allowed disabled:opacity-50';

/* ---------- Note box ---------- */

export function ZNote({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        'border-z-line-soft bg-z-sunken flex items-start gap-2.5 rounded-xl border px-3.5 py-3 text-[12px]',
        className
      )}
      {...props}
    />
  );
}
