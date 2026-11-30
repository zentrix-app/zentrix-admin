'use client';

import { Skeleton } from '@/components/ui/skeleton';
import { ZCard, ZCardBody, ZGrid, zSpan, type ZSpan } from '@/components/zentrix/primitives';
import { useWalletTree } from '@/features/wallet/api/queries';
import type { TenantDto, TenantF0Dto, TenantTreeCounts } from '../../api/types';
import { sampleTreeCounts, summarizeTree, treeViewerToF0 } from '../../utils/tree';
import { SetF0Form } from '../set-f0-form';
import { F0Card } from './f0-card';
import { PanelError } from './panel-error';
import { SampleNote } from './sample-note';
import { TreeCard } from './tree-card';

const SKELETON_ROWS = 3;
// Mirrors the F0 card + tree card split
const SKELETON_SPANS: ZSpan[] = [5, 7];

interface TreeLayoutProps {
  tenant: TenantDto;
  f0: TenantF0Dto;
  counts: TenantTreeCounts;
  footer?: React.ReactNode;
}

function TreeLayout({ tenant, f0, counts, footer }: TreeLayoutProps) {
  return (
    <ZGrid>
      <div className={zSpan(5)}>
        <F0Card tenant={tenant} f0={f0} hideAssign />
      </div>
      <div className={zSpan(7)}>
        <TreeCard counts={counts} footer={footer} />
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
            detail={error.message}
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

// Real wallet-svc tree when the F0 tenant_user is known, sample otherwise
export function TreePanel({ tenant }: { tenant: TenantDto }) {
  if (tenant.f0TenantUserId) {
    return <LiveTree tenant={tenant} tenantUserId={tenant.f0TenantUserId} />;
  }
  if (tenant.f0) {
    return (
      <TreeLayout
        tenant={tenant}
        f0={tenant.f0}
        counts={sampleTreeCounts(tenant)}
        footer={<SampleNote>Dữ liệu mẫu · sàn chưa có F0 trong backend</SampleNote>}
      />
    );
  }
  return (
    <ZGrid>
      <div className={zSpan(12)}>
        <F0Card tenant={tenant} hideAssign />
      </div>
      <div className={zSpan(12)}>
        <SetF0Form tenantId={tenant.id} />
      </div>
    </ZGrid>
  );
}
