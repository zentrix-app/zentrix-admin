import { formatDecimal, toMicro, ZERO_MICRO } from '@/lib/decimal';
import type { DifferenceDto, DifferenceType, ReconciliationDto } from '../api/types';
import { DIFFERENCE_ORDER } from '../constants';

export interface ComparisonRow {
  label: string;
  // Absent when the broker sent no statement for the day
  sent?: string;
  recorded: string;
  differs: boolean;
}

// Totals of one day side by side; a measure that is zero on both sides says nothing and is left out
export function comparisonRows(row: ReconciliationDto): ComparisonRow[] {
  const { statement, recorded, statementStatus } = row;
  const measures = [
    { label: 'Số lệnh', sides: [String(statement.trades), String(recorded.trades)] },
    {
      label: 'Sàn trả cho lệnh (USD)',
      sides: [statement.rebateUsd, recorded.rebateUsd],
      money: true
    },
    { label: 'Số khoản thu hồi', sides: [String(statement.clawbacks), String(recorded.clawbacks)] },
    {
      label: 'Tiền thu hồi (USD)',
      sides: [statement.clawbackUsd, recorded.clawbackUsd],
      money: true
    }
  ];
  return measures
    .filter(({ sides }) => sides.some((side) => toMicro(side) !== ZERO_MICRO))
    .map(({ label, sides, money }) => {
      const [sent, received] = money ? sides.map((side) => formatDecimal(side)) : sides;
      return {
        label,
        sent: statementStatus && sent,
        recorded: received,
        differs: !!statementStatus && sent !== received
      };
    });
}

export interface DifferenceGroup {
  type: DifferenceType;
  // Real number of lines; `lines` holds at most 100 of them
  total: number;
  lines: DifferenceDto[];
}

export function differenceGroups({ differences, counts }: ReconciliationDto): DifferenceGroup[] {
  return DIFFERENCE_ORDER.filter((type) => counts[type] > 0).map((type) => ({
    type,
    total: counts[type],
    lines: differences.filter((d) => d.type === type)
  }));
}
