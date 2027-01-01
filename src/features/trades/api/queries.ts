import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { tradeService } from './service';
import type { TradeFilters } from './types';

const PAGE_SIZE = 20;

export const tradeKeys = {
  all: ['trades'] as const,
  list: (filters: TradeFilters, tenantId: string | undefined, page: number) =>
    [...tradeKeys.all, filters, tenantId, page] as const
};

export function useTrades(
  filters: TradeFilters,
  tenantId: string | undefined,
  page: number,
  enabled: boolean
) {
  return useQuery({
    queryKey: tradeKeys.list(filters, tenantId, page),
    queryFn: () => tradeService.list(filters, tenantId, page, PAGE_SIZE),
    enabled,
    placeholderData: keepPreviousData
  });
}
