import { Icons } from '@/components/icons';
import { ZButton, ZCard, ZCardBody, ZNote } from '@/components/zentrix/primitives';
import { PanelError } from '@/features/tenants/components/detail/panel-error';
import { apiErrorMessage } from '@/lib/api-error';
import type { QueryLike } from '@/lib/query-group';

const FALLBACK = 'Có lỗi khi tải dữ liệu';

interface LoadErrorProps {
  title: string;
  query: Pick<QueryLike, 'error' | 'isFetching' | 'refetch'>;
}

// Failed request inside a card, in place of its content
export function LoadError({ title, query }: LoadErrorProps) {
  return (
    <PanelError
      title={title}
      detail={apiErrorMessage(query.error, FALLBACK)}
      onRetry={() => void query.refetch()}
      retrying={query.isFetching}
    />
  );
}

export function LoadErrorCard({ className, ...props }: LoadErrorProps & { className?: string }) {
  return (
    <ZCard className={className}>
      <ZCardBody>
        <LoadError {...props} />
      </ZCardBody>
    </ZCard>
  );
}

// One line for a failed part of a screen that still works without it
export function LoadErrorNote({ title, query }: LoadErrorProps) {
  return (
    <ZNote role='alert' className='items-center'>
      <Icons.alertCircle className='text-z-down size-4 shrink-0' aria-hidden='true' />
      <span className='flex-1'>{title}</span>
      <ZButton
        type='button'
        size='sm'
        onClick={() => void query.refetch()}
        disabled={query.isFetching}
      >
        <Icons.refresh /> Thử lại
      </ZButton>
    </ZNote>
  );
}
