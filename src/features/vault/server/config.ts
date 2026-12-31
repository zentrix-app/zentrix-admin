// Known chains; the chain id itself is read from the RPC
const CHAINS: ReadonlyMap<number, { network: string; explorerUrl: string }> = new Map([
  [56, { network: 'BNB Smart Chain', explorerUrl: 'https://bscscan.com' }],
  [97, { network: 'BSC Testnet', explorerUrl: 'https://testnet.bscscan.com' }]
]);
// About one day of BSC testnet blocks
const DEFAULT_LOOKBACK_BLOCKS = 200_000;

export const RPC_MAX_BLOCK_RANGE = 10_000;
export const RPC_PARALLEL_QUERIES = 4;
export const MAX_EVENTS = 50;
// Bounds one scan so a slow RPC cannot hold back the vault state
export const MAX_LOG_QUERIES = 40;
export const LOG_SCAN_BUDGET_MS = 15_000;

export interface VaultAccountConfig {
  label: string;
  address: string;
}

function parseAccounts(raw: string): VaultAccountConfig[] {
  return raw
    .split(',')
    .map((entry) => entry.split('='))
    .filter(
      ([label, address]) => label?.trim() && /^0x[0-9a-fA-F]{40}$/.test(address?.trim() ?? '')
    )
    .map(([label, address]) => ({ label: label.trim(), address: address.trim() }));
}

export const VAULT_CONFIG = {
  // Wallets whose roles and gas are shown; label=address, comma separated
  accounts: parseAccounts(process.env.VAULT_ACCOUNTS ?? ''),
  lookbackBlocks: Number(process.env.VAULT_EVENT_LOOKBACK_BLOCKS) || DEFAULT_LOOKBACK_BLOCKS
} as const;

function required(name: 'VAULT_RPC_URL' | 'VAULT_ADDRESS'): string {
  const value = process.env[name]?.trim();
  if (!value) throw new Error(`chưa cấu hình ${name}`);
  return value;
}

export const vaultRpcUrl = () => required('VAULT_RPC_URL');
export const vaultAddress = () => required('VAULT_ADDRESS');

export function describeChain(chainId: number): { network: string; explorerUrl: string | null } {
  return CHAINS.get(chainId) ?? { network: `Chain ${chainId}`, explorerUrl: null };
}
