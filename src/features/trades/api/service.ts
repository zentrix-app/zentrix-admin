import { MemberLevel } from '@/features/members/api/types';
import { enumLookup } from '@/lib/enum-lookup';
import { nextDay } from '@/lib/report-day';
import { adminService } from '@/lib/services/admin.service';
import type { AdminTradeRaw } from '@/lib/services/admin.types';
import type { Page } from '@/lib/services/base.service';
import { TradeStatus, TradeType, type TradeDto, type TradeFilters } from './types';

const TYPES = enumLookup(TradeType);
const STATUSES = enumLookup(TradeStatus);
const LEVELS = enumLookup(MemberLevel);

// Every share of a trade carries the same rates
const rateOf = (raw: AdminTradeRaw, key: 'r1' | 'r2'): number | null => {
  const used = raw.shares?.find((s) => s[key] !== null)?.[key];
  return used ? Number(used) : null;
};

export const toTrade = (raw: AdminTradeRaw): TradeDto => ({
  id: raw.id,
  tenantCode: raw.tenant_code,
  ticket: raw.ticket,
  type: TYPES.get(raw.type) ?? TradeType.TRADE,
  status: STATUSES.get(raw.status) ?? TradeStatus.FAILED,
  symbol: raw.symbol,
  lots: raw.lots,
  closeTime: raw.close_time,
  receivedAt: raw.received_at,
  rebateAmount: raw.rebate_amount,
  rebateCurrency: raw.rebate_currency,
  rebateUsd: raw.rebate_usd,
  platformFeeUsd: raw.platform_fee_usd,
  accountNumber: raw.account_number,
  traderName: raw.user_name ?? undefined,
  traderRole: LEVELS.get(raw.role ?? ''),
  f1Name: raw.f1_name ?? undefined,
  r1Pct: rateOf(raw, 'r1'),
  r2Pct: rateOf(raw, 'r2'),
  shares: raw.shares?.map((s) => ({
    tenantUserId: s.tenant_user_id,
    name: s.name,
    role: s.role,
    amountUsd: s.amount_usd,
    recalledUsd: s.recalled_usd,
    held: s.held
  }))
});

export const tradeService = {
  async list(
    filters: TradeFilters,
    tenantId: string | undefined,
    page: number,
    pageSize: number
  ): Promise<Page<TradeDto>> {
    const result = await adminService.trades({
      tenant_id: tenantId,
      search: filters.search.trim() || undefined,
      type: filters.type,
      status: filters.status,
      from: filters.fromDay,
      // The backend leaves the end day out
      to: filters.toDay && nextDay(filters.toDay),
      page,
      page_size: pageSize
    });
    return { ...result, items: result.items.map(toTrade) };
  }
};
