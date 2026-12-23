import { VAULT_CONFIG } from './config';

const RPC_TIMEOUT_MS = 20_000;

export interface RpcRequest {
  method: string;
  params: unknown[];
}

interface RpcResponse {
  id: number;
  result?: unknown;
  error?: { code: number; message: string };
}

// One request's outcome; a failure leaves the rest of the batch usable
export type RpcOutcome<T> = { ok: true; value: T } | { ok: false; error: string };

// Sends one JSON-RPC batch; throws only when the whole HTTP call fails
export async function rpcBatchSettled<T = unknown>(
  requests: RpcRequest[],
  timeoutMs: number = RPC_TIMEOUT_MS
): Promise<RpcOutcome<T>[]> {
  if (requests.length === 0) return [];
  const res = await fetch(VAULT_CONFIG.rpcUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(requests.map((r, id) => ({ jsonrpc: '2.0', id, ...r }))),
    signal: AbortSignal.timeout(timeoutMs),
    cache: 'no-store'
  });
  if (!res.ok) throw new Error(`RPC HTTP ${res.status}`);
  const body = (await res.json()) as RpcResponse[] | RpcResponse;
  const list = Array.isArray(body) ? body : [body];
  const byId = new Map(list.map((r) => [r.id, r]));
  return requests.map((r, id) => {
    const item = byId.get(id);
    if (item?.error) return { ok: false, error: `${r.method}: ${item.error.message}` };
    if (item?.result === undefined) {
      return { ok: false, error: `RPC returned no result for ${r.method}` };
    }
    return { ok: true, value: item.result as T };
  });
}

// Returns results in request order; any error fails the batch
export async function rpcBatch<T = unknown>(requests: RpcRequest[]): Promise<T[]> {
  return (await rpcBatchSettled<T>(requests)).map((outcome) => {
    if (!outcome.ok) throw new Error(outcome.error);
    return outcome.value;
  });
}

export function ethCall(to: string, data: string): RpcRequest {
  return { method: 'eth_call', params: [{ to, data }, 'latest'] };
}

export function toHex(n: number): string {
  return `0x${n.toString(16)}`;
}
