import { getCloudflareContext } from '@opennextjs/cloudflare';

interface RateLimiter {
  limit(options: { key: string }): Promise<{ success: boolean }>;
}

// Bound in wrangler.jsonc; absent under `next dev`, Docker and tests
function getRateLimiter(): RateLimiter | undefined {
  try {
    const env = getCloudflareContext().env as { FEEDBACK_RATE_LIMITER?: RateLimiter };
    return env.FEEDBACK_RATE_LIMITER;
  } catch {
    return undefined;
  }
}

export async function isRateLimited(adminId: string): Promise<boolean> {
  const result = await getRateLimiter()?.limit({ key: adminId });
  return result?.success === false;
}
