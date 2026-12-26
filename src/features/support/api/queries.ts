import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { supportService } from './service';
import type { TicketFilters } from './types';

const PAGE_SIZE = 30;
// Members write at any time, so open screens keep up on their own
const REFRESH_MS = 30_000;

export const supportKeys = {
  all: ['support'] as const,
  list: (filters: TicketFilters, page: number) =>
    [...supportKeys.all, 'list', filters, page] as const,
  ticket: (id: string) => [...supportKeys.all, 'ticket', id] as const
};

export function useTickets(filters: TicketFilters, page: number, enabled: boolean) {
  return useQuery({
    queryKey: supportKeys.list(filters, page),
    queryFn: () => supportService.list(filters, page, PAGE_SIZE),
    placeholderData: keepPreviousData,
    refetchInterval: REFRESH_MS,
    staleTime: 0,
    enabled
  });
}

export function useTicket(id: string) {
  return useQuery({
    queryKey: supportKeys.ticket(id),
    queryFn: () => supportService.ticket(id),
    refetchInterval: REFRESH_MS,
    staleTime: 0
  });
}

// Refreshes on failure too: the member or another admin may have closed the ticket
function useSupportMutation<T>(mutationFn: (vars: T) => Promise<unknown>) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSettled: () => queryClient.invalidateQueries({ queryKey: supportKeys.all })
  });
}

export const useReplyTicket = () => useSupportMutation(supportService.reply);

export const useCloseTicket = () => useSupportMutation(supportService.close);
