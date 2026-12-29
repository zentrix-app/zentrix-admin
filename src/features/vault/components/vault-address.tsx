import { zText, zTouchText } from '@/components/zentrix/primitives';
import { cn } from '@/lib/utils';

const HEAD = 6;
const TAIL = 4;

interface VaultAddressProps {
  address?: string;
  explorerUrl: string;
  className?: string;
}

// Short mono address linking to the explorer: 0x5DEF…8A8e
export function VaultAddress({ address, explorerUrl, className }: VaultAddressProps) {
  if (!address) return <span className='text-z-muted'>—</span>;
  return (
    <a
      href={`${explorerUrl}/address/${address}`}
      target='_blank'
      rel='noopener noreferrer'
      title={address}
      className={cn(zText.mono, zText.link, zTouchText, className)}
    >
      {`${address.slice(0, HEAD)}…${address.slice(-TAIL)}`}
    </a>
  );
}
