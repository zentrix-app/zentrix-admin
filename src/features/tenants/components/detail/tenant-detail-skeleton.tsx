import { KpiTableSkeleton } from '@/components/layout/page-skeletons';
import { Skeleton } from '@/components/ui/skeleton';

// Logo, name and tabs, then the overview tab
export function TenantDetailSkeleton() {
  return (
    <>
      <div className='flex items-center gap-4'>
        <Skeleton className='size-14 rounded-2xl' />
        <div className='space-y-2'>
          <Skeleton className='h-8 w-56' />
          <Skeleton className='h-4 w-40' />
        </div>
      </div>
      <Skeleton className='h-10 w-full max-w-xl' />
      <KpiTableSkeleton />
    </>
  );
}
