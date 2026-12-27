import type { ZSegmentOption } from '@/components/zentrix/primitives';
import { RETRYABLE_STATUSES, STATUS_LABEL } from '../constants';
import type { StatementRow } from '../types';

export const ALL_STATEMENTS = 'ALL';
export type StatementFilter = StatementRow['status'] | typeof ALL_STATEMENTS;

// Tabs exist only to find the statements that went wrong; none when everything was processed
export function statementFilterOptions(rows: StatementRow[]): ZSegmentOption<StatementFilter>[] {
  const problems = [...RETRYABLE_STATUSES]
    .map((status) => ({
      value: status,
      label: STATUS_LABEL[status],
      count: rows.filter((row) => row.status === status).length
    }))
    .filter((option) => option.count > 0);
  return problems.length
    ? [{ value: ALL_STATEMENTS, label: 'Tất cả', count: rows.length }, ...problems]
    : [];
}
