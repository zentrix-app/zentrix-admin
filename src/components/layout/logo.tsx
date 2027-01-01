import Image from 'next/image';
import { cn } from '@/lib/utils';

const LOGO_ALT = 'Zentrix';
// The theme is only known in the browser, so both images render and CSS shows one
const LOGOS = [
  { src: '/assets/logo-light.svg', hidden: '[[data-theme=dark]_&]:hidden' },
  { src: '/assets/logo.svg', hidden: '[[data-theme=light]_&]:hidden' }
] as const;

// Same wordmark as zentrix-frontend
export function Logo({ className }: { className?: string }) {
  return (
    <span className='inline-flex shrink-0 items-center'>
      {LOGOS.map(({ src, hidden }) => (
        <Image
          key={src}
          src={src}
          alt={LOGO_ALT}
          width={180}
          height={28}
          priority
          unoptimized
          className={cn('h-7 w-auto object-contain', className, hidden)}
        />
      ))}
    </span>
  );
}
