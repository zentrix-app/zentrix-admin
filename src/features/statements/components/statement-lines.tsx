import type { StatementRow } from '../types';

type LineCounts = Pick<StatementRow, 'linesAccepted' | 'linesTotal' | 'linesRejected'>;

// Accepted lines of all lines, and the refused ones only when there are any
export function StatementLines({ row }: { row: LineCounts }) {
  return (
    <>
      {row.linesAccepted}/{row.linesTotal}
      {row.linesRejected > 0 && (
        <span className='text-z-down-text ml-2 font-semibold'>{row.linesRejected} từ chối</span>
      )}
    </>
  );
}
