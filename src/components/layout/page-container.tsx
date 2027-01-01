import * as React from 'react';
import { cn } from '@/lib/utils';
import { Skeleton } from '@/components/ui/skeleton';
import { TableSkeleton } from './page-skeletons';

export interface PageShellSkeletonProps {
  children?: React.ReactNode;
  hasEyebrow?: boolean;
  hasBreadcrumb?: boolean;
  hasDescription?: boolean;
  hasActions?: boolean;
  className?: string;
}

// Page head plus body, for a page whose title is not known yet
export function PageShellSkeleton({
  children = <TableSkeleton />,
  hasEyebrow = true,
  hasBreadcrumb = false,
  hasDescription = false,
  hasActions = true,
  className
}: PageShellSkeletonProps) {
  return (
    <div
      data-slot='page-shell-skeleton'
      className={cn(
        'flex w-full max-w-[1360px] flex-col gap-4 px-7 pt-5 pb-10 max-[900px]:px-4',
        className
      )}
    >
      <div className='flex flex-wrap items-end justify-between gap-4'>
        <div className='space-y-1.5 min-w-0'>
          {hasBreadcrumb && <Skeleton className='h-4 w-48' />}
          {!hasBreadcrumb && hasEyebrow && <Skeleton className='h-4 w-36' />}
          <Skeleton className='h-8 w-60' />
          {hasDescription && <Skeleton className='h-3.5 w-80' />}
        </div>
        {hasActions && (
          <div className='flex flex-wrap gap-2.5'>
            <Skeleton className='h-9 w-28 rounded-xl' />
            <Skeleton className='h-9 w-32 rounded-xl' />
          </div>
        )}
      </div>
      {children}
    </div>
  );
}

export interface PageContainerProps {
  children: React.ReactNode;
  isLoading?: boolean;
  // Body placeholder while loading, for pages that are not one table
  customSkeleton?: React.ReactNode;
  pageTitle?: React.ReactNode;
  pageEyebrow?: React.ReactNode;
  pageBreadcrumb?: React.ReactNode;
  pageDescription?: React.ReactNode;
  pageHeaderAction?: React.ReactNode;
  className?: string;
}

export default function PageContainer({
  children,
  isLoading = false,
  customSkeleton,
  pageTitle,
  pageEyebrow,
  pageBreadcrumb,
  pageDescription,
  pageHeaderAction,
  className
}: PageContainerProps) {
  const hasHeader = pageTitle || pageHeaderAction;

  return (
    <main
      className={cn(
        'flex w-full max-w-[1360px] flex-col gap-4 px-7 pt-5 pb-10 max-[900px]:px-4 animate-in fade-in-50 duration-300',
        className
      )}
    >
      {hasHeader && (
        <div className='flex flex-wrap items-end justify-between gap-4'>
          <div className='min-w-0'>
            {pageBreadcrumb}
            {!pageBreadcrumb && pageEyebrow && (
              <div className='text-z-muted text-[13px] font-medium'>{pageEyebrow}</div>
            )}
            {pageTitle && (
              <h1
                className={cn(
                  'm-0 text-[28px] leading-[1.2] font-bold tracking-[-0.02em] max-[760px]:text-2xl',
                  !pageBreadcrumb && pageEyebrow && 'mt-1'
                )}
              >
                {pageTitle}
              </h1>
            )}
            {pageDescription && (
              <div className='text-z-muted mt-1 text-[13px]'>{pageDescription}</div>
            )}
          </div>
          {pageHeaderAction && <div className='flex flex-wrap gap-2.5'>{pageHeaderAction}</div>}
        </div>
      )}
      {isLoading ? (customSkeleton ?? <TableSkeleton />) : children}
    </main>
  );
}
