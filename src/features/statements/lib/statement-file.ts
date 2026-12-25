import { isDay } from '@/lib/utc-day';

export interface StatementFile {
  // Exactly what is sent; the backend checks the totals against the lines
  text: string;
  date: string;
  tradeCount: number;
  clawbackCount: number;
  rebateUsd: string;
  clawbackUsd: string;
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  !!value && typeof value === 'object' && !Array.isArray(value);

const lines = (value: unknown): number => (Array.isArray(value) ? value.length : 0);
const money = (value: unknown): string =>
  typeof value === 'string' || typeof value === 'number' ? String(value) : '0';

// Reads the daily statement of docs/broker-data-contract.md; null when the file is something else
export function parseStatementFile(text: string): StatementFile | null {
  let json: unknown;
  try {
    json = JSON.parse(text);
  } catch {
    return null;
  }
  if (!isRecord(json) || !isRecord(json.totals)) return null;
  const date = json.statement_date;
  if (typeof date !== 'string' || !isDay(date)) return null;
  return {
    text,
    date,
    tradeCount: lines(json.trades),
    clawbackCount: lines(json.clawbacks),
    rebateUsd: money(json.totals.rebate_total_usd),
    clawbackUsd: money(json.totals.clawback_total_usd)
  };
}
