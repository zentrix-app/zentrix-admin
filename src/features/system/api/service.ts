import { platformApi } from '@/lib/services/platform.service';
import { toSystemStatus } from './mapper';
import type { SystemStatusDto } from './types';

export const systemService = {
  async status(): Promise<SystemStatusDto> {
    return toSystemStatus(await platformApi.system());
  }
};
