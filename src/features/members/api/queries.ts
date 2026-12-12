import { useQuery } from '@tanstack/react-query';
import { memberService } from './service';

export const memberKeys = {
  all: ['members'] as const,
  list: () => [...memberKeys.all, 'list'] as const,
  unownedMt: () => [...memberKeys.all, 'unowned-mt'] as const
};

export function useMembers() {
  return useQuery({ queryKey: memberKeys.list(), queryFn: () => memberService.list() });
}

export function useUnownedMtAccounts() {
  return useQuery({
    queryKey: memberKeys.unownedMt(),
    queryFn: () => memberService.unownedMtAccounts()
  });
}
