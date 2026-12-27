import { expect, it } from 'bun:test';
import { statementFilterOptions } from '@/features/statements/lib/filters';
import type { StatementRow } from '@/features/statements/types';

const rowsOf = (...statuses: string[]) =>
  statuses.map((status) => ({ status })) as unknown as StatementRow[];

it('offers status tabs only for statements that went wrong', () => {
  expect(statementFilterOptions(rowsOf('PROCESSED', 'PENDING'))).toEqual([]);
  const options = statementFilterOptions(rowsOf('PROCESSED', 'FAILED', 'FAILED'));
  expect(options.map((o) => [o.value, o.count])).toEqual([
    ['ALL', 3],
    ['FAILED', 2]
  ] as never);
});
