const KEY_BYTES = 16;

// getRandomValues also works on plain-HTTP LAN origins, where crypto.randomUUID is missing
export function newIdempotencyKey(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(KEY_BYTES));
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}
