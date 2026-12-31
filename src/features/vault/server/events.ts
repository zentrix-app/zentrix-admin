import type { BlockRangeDto, VaultEventDto } from '../api/types';
import { decodeVaultLog } from './abi';
import { MAX_EVENTS, VAULT_CONFIG, vaultAddress } from './config';
import { readLogs } from './logs';
import { rpcBatch, toHex } from './rpc';

interface EventCache {
  vault: string;
  scannedFromBlock: number;
  lastBlock: number;
  events: VaultEventDto[];
  // Blocks up to lastBlock that still have to be read
  missingRanges: BlockRangeDto[];
}

// Kept per server process so each request only scans new blocks and earlier failures
let cache: EventCache | null = null;
let inflight: Promise<EventCache> | null = null;

async function addTimestamps(events: VaultEventDto[]): Promise<void> {
  const blocks = [...new Set(events.filter((e) => e.timestamp === undefined).map((e) => e.block))];
  const headers = await rpcBatch<{ timestamp: string } | null>(
    blocks.map((b) => ({ method: 'eth_getBlockByNumber', params: [toHex(b), false] }))
  ).catch(() => blocks.map(() => null));
  const time = new Map(
    blocks.map((b, i) => [b, headers[i] ? Number(BigInt(headers[i]!.timestamp)) : undefined])
  );
  events.forEach((e) => {
    e.timestamp ??= time.get(e.block);
  });
}

const newestFirst = (a: VaultEventDto, b: VaultEventDto) =>
  b.block - a.block || b.logIndex - a.logIndex;

function emptyCache(head: number, vault: string): EventCache {
  const from = Math.max(0, head - VAULT_CONFIG.lookbackBlocks);
  return { vault, scannedFromBlock: from, lastBlock: from - 1, events: [], missingRanges: [] };
}

async function scan(head: number, decimals: number): Promise<EventCache> {
  const vault = vaultAddress().toLowerCase();
  const prev = cache?.vault === vault ? cache : emptyCache(head, vault);
  const fresh = head > prev.lastBlock ? [{ from: prev.lastBlock + 1, to: head }] : [];
  const { logs, missing } = await readLogs(vault, [...prev.missingRanges, ...fresh]);
  const decoded = logs
    .map((l) => decodeVaultLog(l, decimals))
    .filter((e): e is VaultEventDto => e !== null);
  const events = [...decoded, ...prev.events].toSorted(newestFirst).slice(0, MAX_EVENTS);
  await addTimestamps(events);
  return { ...prev, lastBlock: Math.max(head, prev.lastBlock), events, missingRanges: missing };
}

// Recent vault events up to head, plus the ranges that could not be read; callers share one scan
export async function recentVaultEvents(head: number, decimals: number): Promise<EventCache> {
  inflight ??= scan(head, decimals).finally(() => {
    inflight = null;
  });
  cache = await inflight;
  return cache;
}

export function resetVaultEventCache(): void {
  cache = null;
  inflight = null;
}
