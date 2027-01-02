import { ExplorerChain } from '@/features/payout/components/tx-hash-link';

const MINUTE_MS = 60_000;
export const CHAIN_LATE_MINUTES = 10;

const CHAINS = new Map<number, { label: string; explorer: ExplorerChain }>([
  [56, { label: 'BSC (BEP-20)', explorer: ExplorerChain.BSC }],
  [97, { label: 'BSC Testnet (BEP-20)', explorer: ExplorerChain.BSC_TESTNET }]
]);

export const chainLabel = (chainId: number): string =>
  CHAINS.get(chainId)?.label ?? `Chain ${chainId}`;

export const explorerOf = (chainId?: number): ExplorerChain | undefined =>
  chainId === undefined ? undefined : CHAINS.get(chainId)?.explorer;

// The chain was not read for a while, or never, so new transfers may be missing
export const isChainLate = (checkedAt: string | undefined, now: number): boolean =>
  !checkedAt || now - Date.parse(checkedAt) > CHAIN_LATE_MINUTES * MINUTE_MS;
