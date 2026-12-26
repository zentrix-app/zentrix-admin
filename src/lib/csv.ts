type CsvCell = string | number | undefined | null;

// Text a spreadsheet would run as a formula
const FORMULA_RE = /^[=+\-@\t\r\n]/;
// The same after a ';', quote or line break: Excel splits there when ';' is its list separator
const INNER_FORMULA_RE = /([;\r\n]"*)(?=[=+\-@\t])/g;
const NEGATIVE_NUMBER_RE = /^-\d+(\.\d+)?$/;

const toText = (cell: CsvCell): string => {
  if (cell === undefined || cell === null) return '';
  const text = String(cell);
  if (typeof cell !== 'string' || NEGATIVE_NUMBER_RE.test(text)) return text;
  const safe = text.replace(INNER_FORMULA_RE, "$1'");
  return FORMULA_RE.test(text) ? `'${safe}` : safe;
};

export const escapeCell = (cell: CsvCell): string => {
  const text = toText(cell);
  return /[",;\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
};

// Builds a CSV in the browser and triggers a download; UTF-8 BOM keeps Vietnamese readable in Excel
export function downloadCsv(filename: string, header: string[], rows: CsvCell[][]): void {
  const body = [header, ...rows].map((row) => row.map(escapeCell).join(',')).join('\n');
  const blob = new Blob([`﻿${body}`], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}
