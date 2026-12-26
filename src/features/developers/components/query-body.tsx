import * as React from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import { LoadError } from '@/components/zentrix/load-error';
import { hasFailed, type QueryLike } from '@/lib/query-group';

interface QueryBodyProps {
  query: QueryLike;
  errorTitle: string;
  // Shown instead of the table when the list is empty
  empty?: string | false;
  children: React.ReactNode;
}

// Loading, failure and empty states of a card that lists one query
export function QueryBody({ query, errorTitle, empty, children }: QueryBodyProps) {
  if (hasFailed(query)) {
    return (
      <div className='px-6 pt-1 pb-4 max-[760px]:px-4'>
        <LoadError title={errorTitle} query={query} />
      </div>
    );
  }
  if (query.data === undefined) return <Skeleton className='mx-6 mb-4 h-24 max-[760px]:mx-4' />;
  if (empty) return <p className='text-z-muted m-0 px-5 py-6 text-center text-[13px]'>{empty}</p>;
  return <>{children}</>;
}
