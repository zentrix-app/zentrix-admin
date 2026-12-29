'use client';

import { ZGrid, zSpan } from '@/components/zentrix/primitives';
import { useBrokerTree } from '../../api/queries';
import type { TenantDto } from '../../api/types';
import { F0Card } from './f0-card';
import { TreeCard } from './tree-card';
import { TreeProblemsCard } from './tree-problems-card';

// Read-only: the broker's data is the only source of the tree
export function TreePanel({ tenant }: { tenant: TenantDto }) {
  const { data: tree, error, isFetching, refetch } = useBrokerTree(tenant.id);
  return (
    <ZGrid>
      <div className={zSpan(4)}>
        <F0Card tenant={tenant} />
      </div>
      <div className={zSpan(8)}>
        <TreeCard tenant={tenant} tree={tree} query={{ error, isFetching, refetch }} />
      </div>
      {!!tree?.problems.length && (
        <div className={zSpan(12)}>
          <TreeProblemsCard problems={tree.problems} />
        </div>
      )}
    </ZGrid>
  );
}
