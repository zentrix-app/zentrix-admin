import * as React from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import { ZCard, ZCardBody, ZGrid, type ZSpan } from '@/components/zentrix/primitives';

const TABLE_ROWS = 6;
const DETAIL_ROWS = 5;
const KPI_CELLS = 4;
const LOADING_LABEL = 'Đang tải';

// Width of the detail card beside each width of the list
const DETAIL_SPAN = { 4: 8, 5: 7, 8: 4 } as const satisfies Partial<Record<ZSpan, ZSpan>>;

const times = (count: number, item: (index: number) => React.ReactNode) =>
  Array.from({ length: count }, (_, index) => item(index));

// Announces the wait once for the whole placeholder
function Busy({ children }: { children: React.ReactNode }) {
  return (
    <div role='status' aria-busy='true' className='flex flex-col gap-4'>
      <span className='sr-only'>{LOADING_LABEL}</span>
      {children}
    </div>
  );
}

function KpiCells() {
  return (
    <ZCard className='overflow-hidden'>
      <div className='-mt-px -ml-px grid grid-cols-[repeat(auto-fit,minmax(180px,1fr))] max-[760px]:grid-cols-2'>
        {times(KPI_CELLS, (i) => (
          <div
            key={i}
            className='border-z-line-soft border-t border-l px-6 py-[18px] max-[760px]:px-4 max-[760px]:py-3.5'
          >
            <Skeleton className='h-4 w-24' />
            <Skeleton className='mt-2 h-7 w-20' />
          </div>
        ))}
      </div>
    </ZCard>
  );
}

function TableCard({ span }: { span?: ZSpan }) {
  return (
    <ZCard span={span} className='overflow-hidden'>
      <div className='flex items-center justify-between gap-4 px-6 py-5 max-[760px]:px-4'>
        <Skeleton className='h-5 w-40' />
        <Skeleton className='h-8 w-24 rounded-xl' />
      </div>
      {times(TABLE_ROWS, (i) => (
        <div
          key={i}
          className='border-z-line-soft flex items-center gap-6 border-t px-6 py-4 max-[760px]:px-4'
        >
          <Skeleton className='h-4 flex-1' />
          <Skeleton className='h-4 w-32 max-[760px]:hidden' />
          <Skeleton className='h-4 w-20' />
        </div>
      ))}
    </ZCard>
  );
}

function DetailCard({ span }: { span?: ZSpan }) {
  return (
    <ZCard span={span}>
      <ZCardBody className='gap-4'>
        <Skeleton className='h-5 w-36' />
        {times(DETAIL_ROWS, (i) => (
          <div key={i} className='flex justify-between gap-6'>
            <Skeleton className='h-4 w-28' />
            <Skeleton className='h-4 w-16' />
          </div>
        ))}
      </ZCardBody>
    </ZCard>
  );
}

export function TableSkeleton() {
  return (
    <Busy>
      <TableCard />
    </Busy>
  );
}

export function KpiTableSkeleton() {
  return (
    <Busy>
      <KpiCells />
      <TableCard />
    </Busy>
  );
}

interface ListDetailSkeletonProps {
  list?: keyof typeof DETAIL_SPAN;
  hasKpis?: boolean;
}

export function ListDetailSkeleton({ list = 8, hasKpis = false }: ListDetailSkeletonProps) {
  return (
    <Busy>
      {hasKpis && <KpiCells />}
      <ZGrid>
        <TableCard span={list} />
        <DetailCard span={DETAIL_SPAN[list]} />
      </ZGrid>
    </Busy>
  );
}

export function DetailSkeleton() {
  return (
    <Busy>
      <DetailCard />
    </Busy>
  );
}
