import { useQuery } from '@tanstack/react-query';
import { noticeService } from './service';

const NOTICE_REFRESH_MS = 60_000;

export const noticeKeys = { all: ['notices'] as const };

export function useNotices() {
  return useQuery({
    queryKey: noticeKeys.all,
    queryFn: () => noticeService.list(),
    refetchInterval: NOTICE_REFRESH_MS
  });
}
