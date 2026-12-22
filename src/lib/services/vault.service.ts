import type { VaultSnapshotDto } from '@/features/vault/api/types';
import { BaseService } from './base.service';

export class VaultService extends BaseService {
  constructor() {
    super('/api');
  }

  /**
   * Live vault state read from chain by the admin server (no backend involved)
   * Next route: GET /api/vault
   */
  async getSnapshot(): Promise<VaultSnapshotDto> {
    return this.get<VaultSnapshotDto>('/vault');
  }
}

export const vaultService = new VaultService();
