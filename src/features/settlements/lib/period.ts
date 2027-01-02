import { formatReportDay } from '@/lib/report-day';
import type { SettlementDto } from '../api/types';

const MIDNIGHT = 'T00:00:00.000Z';

type PeriodEnd = Pick<SettlementDto, 'lastDay' | 'cutoff'>;

// Closed at a moment inside a UTC day rather than at its end
export const endsMidDay = ({ cutoff }: Pick<PeriodEnd, 'cutoff'>): boolean =>
  !new Date(cutoff).toISOString().endsWith(MIDNIGHT);

// End of a settlement: its last UTC day, with the UTC time when it ends inside that day, since a day can have many
export function periodEnd({ lastDay, cutoff }: PeriodEnd): string {
  const day = formatReportDay(lastDay);
  if (!endsMidDay({ cutoff })) return day;
  return `${day} ${new Date(cutoff).toISOString().slice(11, 16)} UTC`;
}
