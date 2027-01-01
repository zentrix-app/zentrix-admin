import { ZButton } from '@/components/zentrix/primitives';
import { StatusNotice } from './status-notice';

// Next hides the message of a server error and logs it under this code
const digestOf = (error: unknown): string | undefined =>
  error instanceof Error && 'digest' in error && typeof error.digest === 'string'
    ? error.digest
    : undefined;

interface ErrorNoticeProps {
  error: unknown;
  actionLabel: string;
  onAction: () => void;
}

export function ErrorNotice({ error, actionLabel, onAction }: ErrorNoticeProps) {
  const digest = digestOf(error);
  return (
    <StatusNotice
      icon='alertCircle'
      title='Trang này gặp lỗi'
      detail={
        <>
          Hãy thử lại. Nếu vẫn lỗi, báo cho đội kỹ thuật.
          {digest && <span className='mt-1 block font-mono text-[12px]'>Mã lỗi: {digest}</span>}
        </>
      }
      action={<ZButton onClick={onAction}>{actionLabel}</ZButton>}
    />
  );
}

// For a crash that took the page frame with it: nothing on screen is left to keep
export function ReloadNotice({ error }: { error: unknown }) {
  return (
    <ErrorNotice
      error={error}
      actionLabel='Tải lại trang'
      onAction={() => window.location.reload()}
    />
  );
}
