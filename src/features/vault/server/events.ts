import type { VaultEventDto } from '../api/types';
import { decodeVaultLog, type RawLog } from './abi';
import { MAX_EVENTS, RPC_MAX_BLOCK_RANGE, RPC_PARALLEL_QUERIES, VAULT_CONFIG } from './config';
import { rpcBatch, toHex, type RpcRequest } from './rpc';

interface EventCache {
  vault: string;
  scannedFromBlock: number;
  lastBlock: number;
  events: VaultEventDto[];
}

// Kept per server process so each request only scans blocks mined since the last one
let cache: EventCache | null = null;
let inflight: Promise<EventCache> | null = null;

function logQueries(from: number, to: number, vault: string): RpcRequest[] {
  const out: RpcRequest[] = [];
  for (let start = from; start <= to; start += RPC_MAX_BLOCK_RANGE) {
    const end = Math.min(to, start + RPC_MAX_BLOCK_RANGE - 1);
    out.push({
      method: 'eth_getLogs',
      params: [{ address: vault, fromBlock: toHex(start), toBlock: toHex(end) }]
    });
  }
  return out;
}

async function fetchLogs(queries: RpcRequest[]): Promise<RawLog[]> {
  const logs: RawLog[] = [];
  for (let i = 0; i < queries.length; i += RPC_PARALLEL_QUERIES) {
    const results = await rpcBatch<RawLog[]>(queries.slice(i, i + RPC_PARALLEL_QUERIES));
    results.forEach((r) => logs.push(...r));
  }
  return logs;
}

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

async function scan(head: number, decimals: number): Promise<EventCache> {
  const vault = VAULT_CONFIG.vault.toLowerCase();
  const fresh = !cache || cache.vault !== vault;
  const from = fresh ? Math.max(0, head - VAULT_CONFIG.lookbackBlocks) : cache!.lastBlock + 1;
  if (from > head) return cache!;
  const logs = await fetchLogs(logQueries(from, head, vault));
  const decoded = logs
    .map((l) => decodeVaultLog(l, decimals))
    .filter((e): e is VaultEventDto => e !== null);
  const events = [...decoded, ...(fresh ? [] : cache!.events)]
    .toSorted(newestFirst)
    .slice(0, MAX_EVENTS);
  await addTimestamps(events);
  return {
    vault,
    scannedFromBlock: fresh ? from : cache!.scannedFromBlock,
    lastBlock: head,
    events
  };
}

// Returns recent vault events up to head; concurrent callers share one scan
export async function recentVaultEvents(head: number, decimals: number): Promise<EventCache> {
  inflight ??= scan(head, decimals).finally(() => {
    inflight = null;
  });
  cache = await inflight;
  return cache;
}
