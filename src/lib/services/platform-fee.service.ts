import type { Decimal } from './admin.types';
import { BaseService, type Page } from './base.service';

const seg = encodeURIComponent;

export interface PlatformFeeRateRaw {
  id: string;
  symbol: string;
  usd_per_lot: Decimal;
  effective_from: string;
  // Null for the rate in force
  effective_to?: string | null;
  created_by?: string | null;
}

export interface PlatformFeesRaw {
  rates: PlatformFeeRateRaw[] | null;
  // Traded in the last 30 days, most lots first
  symbols: { symbol: string; lots: Decimal; rebate_usd: Decimal }[] | null;
}

export interface PlatformWalletRaw {
  balance_usd: Decimal;
  held_usd: Decimal;
  earned_usd: Decimal;
  transferred_usd: Decimal;
  tenants:
    | {
        tenant_id: string;
        tenant_code: string;
        tenant_name: string;
        earned_usd: Decimal;
        held_usd: Decimal;
      }[]
    | null;
}

export interface PlatformLedgerRaw {
  seq: number;
  type: string;
  amount_usd: Decimal;
  balance_after: Decimal;
  tenant_id: string | null;
  tenant_code: string | null;
  settlement_id: string | null;
  ticket: string | null;
  tx_hash: string | null;
  created_at: string;
}

export interface PlatformTransferRaw {
  id: string;
  amount_usd: Decimal;
  to_address: string;
  tx_hash: string;
  note: string;
  transferred_at: string;
  created_at: string;
  voided_at: string | null;
  void_reason: string;
  // Email; only in the list
  recorded_by?: string | null;
}

export interface SetPlatformFeeBody {
  symbol: string;
  usd_per_lot: Decimal;
}

export interface RecordTransferBody {
  amount: Decimal;
  to_address: string;
  tx_hash: string;
  transferred_at: string;
  note?: string;
}

interface PageParams {
  page: number;
  limit: number;
}

export interface PlatformLedgerParams extends PageParams {
  tenant_id?: string;
  type?: string;
}

// Read side: GET /api/v1/admin/platform-*
class PlatformFeeReadService extends BaseService {
  constructor() {
    super('/api/admin');
  }

  fees(tenantId: string): Promise<PlatformFeesRaw> {
    return this.get('/platform-fees', { tenant_id: tenantId });
  }

  wallet(): Promise<PlatformWalletRaw> {
    return this.get('/platform-wallet');
  }

  ledger(params: PlatformLedgerParams): Promise<Page<PlatformLedgerRaw>> {
    return this.getPage('/platform-wallet/ledger', { ...params });
  }

  transfers(params: PageParams): Promise<Page<PlatformTransferRaw>> {
    return this.getPage('/platform-wallet/transfers', { ...params });
  }
}

// Writes: /api/v1/wallet/platform-*
class PlatformFeeWalletService extends BaseService {
  constructor() {
    super('/api/wallet');
  }

  setFee(tenantId: string, body: SetPlatformFeeBody): Promise<unknown> {
    return this.put(`/platform-fees/${seg(tenantId)}`, body);
  }

  removeFee(tenantId: string, symbol: string): Promise<unknown> {
    return this.delete(`/platform-fees/${seg(tenantId)}`, { params: { symbol } });
  }

  recordTransfer(body: RecordTransferBody): Promise<PlatformTransferRaw> {
    return this.post('/platform-transfers', body);
  }

  voidTransfer(id: string, reason: string): Promise<PlatformTransferRaw> {
    return this.post(`/platform-transfers/${seg(id)}/void`, { reason });
  }
}

export const platformFeeReadApi = new PlatformFeeReadService();
export const platformFeeWalletApi = new PlatformFeeWalletService();
