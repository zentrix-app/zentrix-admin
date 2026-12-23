import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { mergeRanges, splitRange } from '@/features/vault/lib/block-ranges';
import { RPC_MAX_BLOCK_RANGE, VAULT_CONFIG } from '@/features/vault/server/config';
import { recentVaultEvents, resetVaultEventCache } from '@/features/vault/server/events';
import { readVaultSnapshot } from '@/features/vault/server/snapshot';

const realFetch = globalThis.fetch;
const HEAD = 1_000_000;
const START = HEAD - VAULT_CONFIG.lookbackBlocks;
const WORD = `0x${'0'.repeat(63)}6`;

interface Rpc {
  id: number;
  method: string;
  params: [{ fromBlock: string; toBlock: string }];
}

let asked: number[] = [];

// Answers every call; eth_getLogs fails for the start blocks in `broken`
function stubRpc(broken: Set<number> | 'all', head = HEAD) {
  asked = [];
  globalThis.fetch = (async (_url: string, init: RequestInit) => {
    const batch = JSON.parse(String(init.body)) as Rpc[];
    return Response.json(
      batch.map(({ id, method, params }) => {
        if (method === 'eth_blockNumber') return { id, result: `0x${head.toString(16)}` };
        if (method !== 'eth_getLogs') return { id, result: WORD };
        const from = Number(params[0].fromBlock);
        asked.push(from);
        return broken === 'all' || broken.has(from)
          ? { id, error: { code: -32000, message: 'pruned history unavailable' } }
          : { id, result: [] };
      })
    );
  }) as unknown as typeof fetch;
}

beforeEach(resetVaultEventCache);
afterEach(() => {
  globalThis.fetch = realFetch;
  resetVaultEventCache();
});

describe('block ranges', () => {
  it('merges touching ranges and keeps gaps', () => {
    expect(
      mergeRanges([
        { from: 21, to: 30 },
        { from: 1, to: 10 },
        { from: 11, to: 12 }
      ])
    ).toEqual([
      { from: 1, to: 12 },
      { from: 21, to: 30 }
    ]);
  });

  it('splits without overlap', () => {
    expect(splitRange({ from: 5, to: 9 }, 2)).toEqual([
      { from: 5, to: 6 },
      { from: 7, to: 8 },
      { from: 9, to: 9 }
    ]);
  });
});

describe('vault event scan', () => {
  it('reports a pruned range, then retries only that range and new blocks', async () => {
    stubRpc(new Set([START]));
    const first = await recentVaultEvents(HEAD, 18);
    expect(first.missingRanges).toEqual([{ from: START, to: START + RPC_MAX_BLOCK_RANGE - 1 }]);
    expect(first.scannedFromBlock).toBe(START);

    stubRpc(new Set());
    const second = await recentVaultEvents(HEAD + 5, 18);
    expect(asked.toSorted((a, b) => a - b)).toEqual([START, HEAD + 1]);
    expect(second.missingRanges).toEqual([]);
  });

  it('asks nothing once every block is read', async () => {
    stubRpc(new Set());
    await recentVaultEvents(HEAD, 18);
    stubRpc(new Set());
    await recentVaultEvents(HEAD, 18);
    expect(asked).toEqual([]);
  });

  it('still returns vault state and accounts when no range can be read', async () => {
    stubRpc('all');
    const snapshot = await readVaultSnapshot();
    expect(snapshot.accounts.length).toBeGreaterThan(0);
    expect(snapshot.headBlock).toBe(HEAD);
    expect(snapshot.events).toEqual([]);
    expect(snapshot.missingRanges).toEqual([{ from: START, to: HEAD }]);
  });
});
