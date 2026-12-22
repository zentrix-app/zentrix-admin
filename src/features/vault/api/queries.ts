import { useQuery } from '@tanstack/react-query';
import { vaultService } from './service';
import type { VaultSnapshotDto } from './types';

// A paused vault must show up without a manual reload
const VAULT_REFETCH_MS = 30_000;

export const vaultKeys = {
  all: ['vault'] as const,
  snapshot: () => [...vaultKeys.all, 'snapshot'] as const
};

export function useVaultSnapshot() {
  return useQuery<VaultSnapshotDto>({
    queryKey: vaultKeys.snapshot(),
    queryFn: () => vaultService.getSnapshot(),
    refetchInterval: VAULT_REFETCH_MS
  });
}
