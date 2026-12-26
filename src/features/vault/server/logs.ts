import type { BlockRangeDto } from '../api/types';
import { mergeRanges, splitRange } from '../lib/block-ranges';
import type { RawLog } from './abi';
import {
  LOG_SCAN_BUDGET_MS,
  MAX_LOG_QUERIES,
  RPC_MAX_BLOCK_RANGE,
  RPC_PARALLEL_QUERIES
} from './config';
import { rpcBatchSettled, toHex, type RpcOutcome, type RpcRequest } from './rpc';

export interface LogScan {
  logs: RawLog[];
  // Ranges not read this time, merged and ascending
  missing: BlockRangeDto[];
}

const logQuery = (vault: string, { from, to }: BlockRangeDto): RpcRequest => ({
  method: 'eth_getLogs',
  params: [{ address: vault, fromBlock: toHex(from), toBlock: toHex(to) }]
});

async function readBatch(
  vault: string,
  ranges: BlockRangeDto[],
  timeoutMs: number
): Promise<RpcOutcome<RawLog[]>[]> {
  try {
    return await rpcBatchSettled<RawLog[]>(
      ranges.map((r) => logQuery(vault, r)),
      timeoutMs
    );
  } catch (err) {
    const error = err instanceof Error ? err.message : 'RPC unreachable';
    return ranges.map(() => ({ ok: false, error }));
  }
}

// Reads vault logs newest range first; an unreadable range is reported, never thrown
export async function readLogs(vault: string, wanted: BlockRangeDto[]): Promise<LogScan> {
  const pieces = mergeRanges(wanted)
    .flatMap((r) => splitRange(r, RPC_MAX_BLOCK_RANGE))
    .toReversed();
  const queue = pieces.slice(0, MAX_LOG_QUERIES);
  const missing = pieces.slice(MAX_LOG_QUERIES);
  const logs: RawLog[] = [];
  const deadline = Date.now() + LOG_SCAN_BUDGET_MS;
  for (let i = 0; i < queue.length; i += RPC_PARALLEL_QUERIES) {
    const batch = queue.slice(i, i + RPC_PARALLEL_QUERIES);
    const timeLeft = deadline - Date.now();
    if (timeLeft <= 0) {
      missing.push(...queue.slice(i));
      break;
    }
    const outcomes = await readBatch(vault, batch, timeLeft);
    outcomes.forEach((outcome, j) => {
      if (outcome.ok) logs.push(...outcome.value);
      else missing.push(batch[j]);
    });
  }
  return { logs, missing: mergeRanges(missing) };
}
