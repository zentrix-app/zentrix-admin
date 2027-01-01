import Link from 'next/link';
import { zText, zTouchText } from '@/components/zentrix/primitives';
import { formatReportDay } from '@/lib/report-day';
import { cn } from '@/lib/utils';
import { reconciliationHref } from '../lib/statement-mismatch';

interface ReconciliationLinkProps {
  // UTC day, YYYY-MM-DD
  day: string;
  // Keeps a half-filled dialog open behind it
  newTab?: boolean;
}

// Day that opens the comparison of its statement with the recorded trades
export function ReconciliationLink({ day, newTab }: ReconciliationLinkProps) {
  return (
    <Link
      href={reconciliationHref(day)}
      target={newTab ? '_blank' : undefined}
      aria-label={`Đối chiếu sao kê ngày ${formatReportDay(day)}`}
      className={cn('num underline underline-offset-2', zText.link, zTouchText)}
    >
      {formatReportDay(day)}
    </Link>
  );
}
