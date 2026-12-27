'use client';

import { useDetailParam } from '@/hooks/use-detail-param';
import { useIsMobile } from '@/hooks/use-mobile';
import { AGENT_PARAM } from './constants';

// Selected agent lives in ?agent= so the detail panel is linkable; only phones open it over the table
export function useAgentSelection() {
  const { id, open, close, hrefFor } = useDetailParam(AGENT_PARAM, useIsMobile());
  return { selectedId: id ?? null, hrefFor, select: open, clear: close };
}
