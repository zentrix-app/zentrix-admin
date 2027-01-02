'use client';

import { toast } from 'sonner';
import { Icons } from '@/components/icons';
import { zText, zTouchText } from '@/components/zentrix/primitives';
import { cn } from '@/lib/utils';

export enum ExplorerChain {
  BSC = 'bsc',
  BSC_TESTNET = 'bsc-testnet',
  ETHEREUM = 'ethereum',
  ARBITRUM = 'arbitrum',
  POLYGON = 'polygon'
}

const EXPLORER_TX_URL: Record<ExplorerChain, string> = {
  [ExplorerChain.BSC]: 'https://bscscan.com/tx/',
  [ExplorerChain.BSC_TESTNET]: 'https://testnet.bscscan.com/tx/',
  [ExplorerChain.ETHEREUM]: 'https://etherscan.io/tx/',
  [ExplorerChain.ARBITRUM]: 'https://arbiscan.io/tx/',
  [ExplorerChain.POLYGON]: 'https://polygonscan.com/tx/'
};

const HASH_HEAD = 6;
const HASH_TAIL = 4;

interface TxHashLinkProps {
  hash?: string;
  // Without it the hash is plain text: a link to the wrong network shows a tx that does not exist
  chain?: ExplorerChain;
  copyable?: boolean;
  className?: string;
}

// Short mono tx hash linking to the block explorer: 0x5e1a…9c0d
export function TxHashLink({ hash, chain, copyable, className }: TxHashLinkProps) {
  if (!hash) return <span className='text-z-muted'>—</span>;

  const handleCopy = () => {
    navigator.clipboard
      .writeText(hash)
      .then(() => toast.success('Đã sao chép tx hash'))
      .catch(() => toast.error('Không sao chép được tx hash'));
  };

  const short = `${hash.slice(0, HASH_HEAD)}…${hash.slice(-HASH_TAIL)}`;
  return (
    <span className={cn('inline-flex items-center gap-1', className)}>
      {chain ? (
        <a
          href={`${EXPLORER_TX_URL[chain]}${hash}`}
          target='_blank'
          rel='noopener noreferrer'
          title={hash}
          className={cn(zText.mono, zText.link, zTouchText)}
        >
          {short}
        </a>
      ) : (
        <span title={hash} className={zText.mono}>
          {short}
        </span>
      )}
      {copyable && (
        <button
          type='button'
          onClick={handleCopy}
          aria-label='Sao chép tx hash'
          className={cn('text-z-muted hover:text-z-fg cursor-pointer rounded p-0.5', zTouchText)}
        >
          <Icons.zCopy className='size-3.5' />
        </button>
      )}
    </span>
  );
}
