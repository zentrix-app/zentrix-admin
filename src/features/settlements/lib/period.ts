import { formatReportDay } from '@/lib/report-day';
import { SettlementSource, type SettlementDto } from '../api/types';

// End of a settlement: its last UTC day, and for a realtime one the UTC time too, since a day can have many
export function periodEnd({ source, lastDay, cutoff }: SettlementDto): string {
  const day = formatReportDay(lastDay);
  if (source !== SettlementSource.REALTIME) return day;
  return `${day} ${new Date(cutoff).toISOString().slice(11, 16)} UTC`;
}
