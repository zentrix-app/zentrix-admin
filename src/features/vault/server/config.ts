// Testnet vault from zentrix-contract/deployments/bsc-testnet.json
const DEFAULT_VAULT = '0xfc546ec4eae38c3d8e37a3cfecab495990c60989';
// data-seed-prebsc refuses eth_getLogs; publicnode serves it up to 10k blocks per query
const DEFAULT_RPC_URL = 'https://bsc-testnet-rpc.publicnode.com';
const DEFAULT_EXPLORER_URL = 'https://testnet.bscscan.com';
const DEFAULT_NETWORK = 'BSC Testnet';
// Wallets whose roles and gas are shown; label=address, comma separated
const DEFAULT_ACCOUNTS =
  'Deployer (admin)=0x5DEF3cBBCDf13723CfcbE04757Ddc35414F88A8e,' +
  'Relayer broker-sim=0xc666d7f8EA6180223c08D7A83dE99A5772b08733,' +
  'Pauser watchdog=0xd7838F163e7b3F2eb671a9BE55ce918090E526F5';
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
  rpcUrl: process.env.VAULT_RPC_URL || DEFAULT_RPC_URL,
  vault: process.env.VAULT_ADDRESS || DEFAULT_VAULT,
  explorerUrl: process.env.VAULT_EXPLORER_URL || DEFAULT_EXPLORER_URL,
  network: process.env.VAULT_NETWORK_NAME || DEFAULT_NETWORK,
  accounts: parseAccounts(process.env.VAULT_ACCOUNTS || DEFAULT_ACCOUNTS),
  lookbackBlocks: Number(process.env.VAULT_EVENT_LOOKBACK_BLOCKS) || DEFAULT_LOOKBACK_BLOCKS
} as const;
