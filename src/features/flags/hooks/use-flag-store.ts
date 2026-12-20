'use client';

import * as React from 'react';
import type { FeatureFlagDto } from '../api/types';
import { localIsoNow } from '../utils';

// Shown as "last changed by" for edits made in this session
const SESSION_ACTOR = 'Bạn (chưa lưu)';

export type FlagPatch = Partial<Pick<FeatureFlagDto, 'enabled' | 'rolloutPct' | 'overrides'>>;

// Client-only flag state; nothing is persisted
export function useFlagStore(initial: FeatureFlagDto[]) {
  const [flags, setFlags] = React.useState(initial);

  const update = React.useCallback((key: string, patch: FlagPatch) => {
    setFlags((prev) =>
      prev.map((f) =>
        f.key === key ? { ...f, ...patch, updatedBy: SESSION_ACTOR, updatedAt: localIsoNow() } : f
      )
    );
  }, []);

  const byKey = React.useMemo(() => new Map(flags.map((f) => [f.key, f])), [flags]);

  return { flags, byKey, update };
}
