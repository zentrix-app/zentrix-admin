import { Icons } from '@/components/icons';
import { formatAmount } from '@/lib/format-number';
import { ZButton } from './primitives';

interface ZPagerProps {
  page: number;
  totalPages: number;
  total: number;
  // Plural noun for the counter, e.g. "thao tác"
  noun: string;
  disabled?: boolean;
  onPageChange: (page: number) => void;
}

// Previous / next pager with a total, for server-paginated tables; an empty list says so itself
export function ZPager({ page, totalPages, total, noun, disabled, onPageChange }: ZPagerProps) {
  if (total === 0) return null;
  if (totalPages <= 1) {
    return (
      <div className='border-z-line-soft text-z-muted border-t px-6 py-3 text-[12px] max-[760px]:px-4'>
        {formatAmount(total, 0)} {noun}
      </div>
    );
  }
  return (
    <nav
      aria-label='Phân trang'
      className='border-z-line-soft flex flex-wrap items-center justify-between gap-3 border-t px-6 py-3 max-[760px]:px-4'
    >
      <span className='text-z-muted text-[12px]'>
        {formatAmount(total, 0)} {noun} · trang {page} / {totalPages}
      </span>
      <span className='flex gap-2'>
        <ZButton size='sm' disabled={disabled || page <= 1} onClick={() => onPageChange(page - 1)}>
          <Icons.chevronLeft aria-hidden='true' /> Trước
        </ZButton>
        <ZButton
          size='sm'
          disabled={disabled || page >= totalPages}
          onClick={() => onPageChange(page + 1)}
        >
          Sau <Icons.chevronRight aria-hidden='true' />
        </ZButton>
      </span>
    </nav>
  );
}
