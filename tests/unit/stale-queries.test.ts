import { afterEach, describe, expect, it } from 'bun:test';
import { onlineManager, QueryClient, QueryObserver } from '@tanstack/react-query';
import { staleSince } from '@/lib/stale-queries';

const cleanups: (() => void)[] = [];
afterEach(() => {
  for (const run of cleanups.splice(0)) run();
  onlineManager.setOnline(true);
});

const fail = async () => {
  throw new Error('down');
};

function setup() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  cleanups.push(() => client.clear());
  // Shows a query on screen, already holding data read at `readAt`
  const show = (key: string, readAt?: number, queryFn: () => Promise<unknown> = fail) => {
    if (readAt !== undefined) client.setQueryData([key], 'old', { updatedAt: readAt });
    const observer = new QueryObserver(client, { queryKey: [key], queryFn, staleTime: Infinity });
    cleanups.push(observer.subscribe(() => {}));
    return observer;
  };
  return { client, show, since: () => staleSince(client.getQueryCache()) };
}

describe('figures on screen', () => {
  it('are up to date until a refresh fails, and again once one succeeds', async () => {
    let down = true;
    const { show, since } = setup();
    const query = show('a', 1000, async () => (down ? fail() : 'new'));
    expect(since()).toBeUndefined();
    await query.refetch();
    expect(since()).toBe(1000);
    down = false;
    await query.refetch();
    expect(since()).toBeUndefined();
  });

  it('report the oldest read among those that failed', async () => {
    const { show, since } = setup();
    show('fine', 500, async () => 'new');
    await Promise.all([show('a', 3000).refetch(), show('b', 2000).refetch()]);
    expect(since()).toBe(2000);
  });

  it('stay marked while the retry runs', async () => {
    const { show, since } = setup();
    const query = show('a', 1000);
    await query.refetch();
    const retry = query.refetch();
    expect(since()).toBe(1000);
    await retry;
  });

  it('are not old when there was never any data: the screen shows its own error', async () => {
    const { show, since } = setup();
    await show('a').refetch();
    expect(since()).toBeUndefined();
  });

  it('ignore a failed query that left the screen', async () => {
    const { client, since } = setup();
    client.setQueryData(['a'], 'old', { updatedAt: 1000 });
    await client.fetchQuery({ queryKey: ['a'], queryFn: fail }).catch(() => {});
    expect(since()).toBeUndefined();
  });

  it('are old while a refresh waits for the network', () => {
    const { show, since } = setup();
    const query = show('a', 1000);
    onlineManager.setOnline(false);
    void query.refetch();
    expect(since()).toBe(1000);
  });
});
