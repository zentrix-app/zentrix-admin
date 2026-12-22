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

// Sends one JSON-RPC batch and returns results in request order; any error fails the batch
export async function rpcBatch<T = unknown>(requests: RpcRequest[]): Promise<T[]> {
  if (requests.length === 0) return [];
  const res = await fetch(VAULT_CONFIG.rpcUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(requests.map((r, id) => ({ jsonrpc: '2.0', id, ...r }))),
    signal: AbortSignal.timeout(RPC_TIMEOUT_MS),
    cache: 'no-store'
  });
  if (!res.ok) throw new Error(`RPC HTTP ${res.status}`);
  const body = (await res.json()) as RpcResponse[] | RpcResponse;
  const list = Array.isArray(body) ? body : [body];
  const byId = new Map(list.map((r) => [r.id, r]));
  return requests.map((r, id) => {
    const item = byId.get(id);
    if (!item) throw new Error(`RPC returned no result for ${r.method}`);
    if (item.error) throw new Error(`${r.method}: ${item.error.message}`);
    return item.result as T;
  });
}

export function ethCall(to: string, data: string): RpcRequest {
  return { method: 'eth_call', params: [{ to, data }, 'latest'] };
}

export function toHex(n: number): string {
  return `0x${n.toString(16)}`;
}
