'use client';

import { Skeleton } from '@/components/ui/skeleton';
import { ZCard, ZCardBody, ZGrid, zSpan, type ZSpan } from '@/components/zentrix/primitives';
import { useWalletTree } from '@/features/wallet/api/queries';
import { apiErrorMessage } from '@/lib/api-error';
import type { TenantDto, TenantF0Dto, TenantTreeCounts } from '../../api/types';
import { summarizeTree, treeViewerToF0 } from '../../utils/tree';
import { F0AssignPanel } from '../f0-assign-panel';
import { F0Card } from './f0-card';
import { PanelError } from './panel-error';
import { TreeCard } from './tree-card';

const SKELETON_ROWS = 3;
// Mirrors the F0 card + tree card split
const SKELETON_SPANS: ZSpan[] = [5, 7];

interface TreeLayoutProps {
  tenant: TenantDto;
  f0: TenantF0Dto;
  counts: TenantTreeCounts;
}

function TreeLayout({ tenant, f0, counts }: TreeLayoutProps) {
  return (
    <ZGrid>
      <div className={zSpan(5)}>
        <F0Card tenant={tenant} f0={f0} hideAssign />
      </div>
      <div className={zSpan(7)}>
        <TreeCard counts={counts} />
      </div>
    </ZGrid>
  );
}

function TreeSkeleton() {
  return (
    <ZGrid aria-busy='true' aria-label='Đang tải cây đại lý'>
      {SKELETON_SPANS.map((span) => (
        <ZCard key={span} className={zSpan(span)}>
          <ZCardBody className='gap-3'>
            <Skeleton className='h-5 w-32' />
            {Array.from({ length: SKELETON_ROWS }, (_, i) => (
              <Skeleton key={i} className='h-4 w-full' />
            ))}
          </ZCardBody>
        </ZCard>
      ))}
    </ZGrid>
  );
}

function LiveTree({ tenant, tenantUserId }: { tenant: TenantDto; tenantUserId: string }) {
  const { data, error, isPending, isFetching, refetch } = useWalletTree(tenant.id, tenantUserId);
  if (isPending) return <TreeSkeleton />;
  if (error) {
    return (
      <ZCard aria-label='Cây đại lý'>
        <ZCardBody>
          <PanelError
            title='Không tải được cây từ backend'
            detail={apiErrorMessage(error, 'Có lỗi khi tải dữ liệu')}
            onRetry={() => refetch()}
            retrying={isFetching}
          />
        </ZCardBody>
      </ZCard>
    );
  }
  return (
    <TreeLayout tenant={tenant} f0={treeViewerToF0(data.viewer)} counts={summarizeTree(data)} />
  );
}

// wallet-svc tree under the F0; the assign panel while the tenant has none
export function TreePanel({ tenant }: { tenant: TenantDto }) {
  if (tenant.f0TenantUserId) {
    return <LiveTree tenant={tenant} tenantUserId={tenant.f0TenantUserId} />;
  }
  return (
    <ZGrid>
      <div className={zSpan(12)}>
        <F0Card tenant={tenant} hideAssign />
      </div>
      <div className={zSpan(12)}>
        <F0AssignPanel tenantId={tenant.id} />
      </div>
    </ZGrid>
  );
}
