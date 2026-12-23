import { VaultRole, type VaultAccountDto, type VaultSnapshotDto } from '../api/types';
import {
  encodeHasRole,
  formatUnits,
  isNonZero,
  SELECTOR,
  wordToAddress,
  wordToBigInt
} from './abi';
import { VAULT_CONFIG, type VaultAccountConfig } from './config';
import { recentVaultEvents } from './events';
import { ethCall, rpcBatch } from './rpc';

const NATIVE_DECIMALS = 18;
const ROLES = Object.values(VaultRole);
const ADMIN_LABEL = 'Admin hiện tại';

const VAULT_VIEWS = [
  SELECTOR.paused,
  SELECTOR.maxPayoutAmount,
  SELECTOR.dailyPayoutLimit,
  SELECTOR.remainingDailyLimit,
  SELECTOR.availableToAllocate,
  SELECTOR.totalPaidOut,
  SELECTOR.totalPendingFees,
  SELECTOR.admin,
  SELECTOR.pendingAdmin,
  SELECTOR.token
] as const;

// The on-chain admin is always listed, even when it is not in VAULT_ACCOUNTS
function withAdmin(accounts: readonly VaultAccountConfig[], admin: string): VaultAccountConfig[] {
  const known = accounts.some((a) => a.address.toLowerCase() === admin.toLowerCase());
  return known ? [...accounts] : [...accounts, { label: ADMIN_LABEL, address: admin }];
}

async function readAccounts(
  vault: string,
  accounts: VaultAccountConfig[]
): Promise<VaultAccountDto[]> {
  const roleCalls = accounts.flatMap((a) =>
    ROLES.map((r) => ethCall(vault, encodeHasRole(r, a.address)))
  );
  const gasCalls = accounts.map((a) => ({
    method: 'eth_getBalance',
    params: [a.address, 'latest']
  }));
  const results = await rpcBatch<string>([...roleCalls, ...gasCalls]);
  return accounts.map((a, i) => ({
    label: a.label,
    address: a.address,
    roles: ROLES.filter((_, j) => isNonZero(results[i * ROLES.length + j])),
    gasBnb: formatUnits(wordToBigInt(results[roleCalls.length + i]), NATIVE_DECIMALS)
  }));
}

// Reads vault state, role holders and recent events straight from chain
export async function readVaultSnapshot(): Promise<VaultSnapshotDto> {
  const { vault } = VAULT_CONFIG;
  const [chainIdHex, headHex, ...views] = await rpcBatch<string>([
    { method: 'eth_chainId', params: [] },
    { method: 'eth_blockNumber', params: [] },
    ...VAULT_VIEWS.map((s) => ethCall(vault, s))
  ]);
  const [
    paused,
    maxPayout,
    daily,
    remaining,
    available,
    paidOut,
    fees,
    admin,
    pendingAdmin,
    token
  ] = views;
  const tokenAddress = wordToAddress(token);
  const [decimalsWord] = await rpcBatch<string>([ethCall(tokenAddress, SELECTOR.decimals)]);
  const decimals = Number(wordToBigInt(decimalsWord));
  const amount = (w: string) => formatUnits(wordToBigInt(w), decimals);
  const head = Number(BigInt(headHex));

  const [accounts, events] = await Promise.all([
    readAccounts(vault, withAdmin(VAULT_CONFIG.accounts, wordToAddress(admin))),
    recentVaultEvents(head, decimals)
  ]);

  return {
    network: VAULT_CONFIG.network,
    chainId: Number(BigInt(chainIdHex)),
    explorerUrl: VAULT_CONFIG.explorerUrl,
    vault,
    token: tokenAddress,
    paused: isNonZero(paused),
    maxPayout: amount(maxPayout),
    dailyLimit: amount(daily),
    remainingDaily: amount(remaining),
    available: amount(available),
    totalPaidOut: amount(paidOut),
    pendingFees: amount(fees),
    admin: wordToAddress(admin),
    pendingAdmin: wordToAddress(pendingAdmin),
    accounts,
    events: events.events,
    scannedFromBlock: events.scannedFromBlock,
    missingRanges: events.missingRanges,
    headBlock: head,
    readAt: new Date().toISOString()
  };
}
