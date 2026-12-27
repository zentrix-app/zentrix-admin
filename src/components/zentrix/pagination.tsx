'use client';

import * as React from 'react';
import Link from 'next/link';
import { Icons } from '@/components/icons';
import { ZButton } from '@/components/zentrix/primitives';
import { cn } from '@/lib/utils';

export interface PaginationMeta {
  page: number;
  page_size: number;
  total_items: number;
  total_pages: number;
}

interface ZPaginationProps {
  pagination?: PaginationMeta | null;
  onPageChange?: (page: number) => void;
  getHref?: (page: number) => string;
  className?: string;
}

export function ZPagination({ pagination, onPageChange, getHref, className }: ZPaginationProps) {
  // One page has nowhere to go, and its rows are all in sight
  if (!pagination || pagination.total_pages <= 1) return null;

  const { page, total_pages: totalPages, total_items: totalItems } = pagination;
  const hasPrev = page > 1;
  const hasNext = page < totalPages;

  return (
    <div
      className={cn(
        'border-z-line flex flex-wrap items-center justify-between gap-3 border-t px-4 py-3',
        className
      )}
    >
      <span className='num text-z-muted text-[12px]'>
        Trang {page} / {totalPages} · {totalItems} mục
      </span>

      <div className='flex items-center gap-2'>
        {hasPrev && getHref ? (
          <ZButton asChild size='sm'>
            <Link href={getHref(page - 1)}>
              <Icons.chevronLeft size={14} />
              Trước
            </Link>
          </ZButton>
        ) : (
          <ZButton
            type='button'
            size='sm'
            disabled={!hasPrev}
            onClick={() => onPageChange?.(page - 1)}
          >
            <Icons.chevronLeft size={14} />
            Trước
          </ZButton>
        )}

        {hasNext && getHref ? (
          <ZButton asChild size='sm'>
            <Link href={getHref(page + 1)}>
              Sau
              <Icons.chevronRight size={14} />
            </Link>
          </ZButton>
        ) : (
          <ZButton
            type='button'
            size='sm'
            disabled={!hasNext}
            onClick={() => onPageChange?.(page + 1)}
          >
            Sau
            <Icons.chevronRight size={14} />
          </ZButton>
        )}
      </div>
    </div>
  );
}

export function useClientPagination<T>(
  items: readonly T[],
  pageSize: number = 10,
  resetKey?: string | number
): {
  page: number;
  setPage: (page: number) => void;
  pagedItems: T[];
  pagination: PaginationMeta;
} {
  const [state, setState] = React.useState<{ page: number; resetKey: string | number | undefined }>(
    {
      page: 1,
      resetKey
    }
  );

  const currentPage = state.resetKey === resetKey ? state.page : 1;
  const setPage = React.useCallback(
    (nextPage: number) => {
      setState({ page: nextPage, resetKey });
    },
    [resetKey]
  );

  const totalItems = items.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const safePage = Math.min(Math.max(1, currentPage), totalPages);
  const start = (safePage - 1) * pageSize;
  const pagedItems = React.useMemo(
    () => items.slice(start, start + pageSize),
    [items, start, pageSize]
  );

  const pagination = React.useMemo<PaginationMeta>(
    () => ({
      page: safePage,
      page_size: pageSize,
      total_items: totalItems,
      total_pages: totalPages
    }),
    [safePage, pageSize, totalItems, totalPages]
  );

  return { page: safePage, setPage, pagedItems, pagination };
}
