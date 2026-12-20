type CsvCell = string | number | undefined | null;

const escapeCell = (cell: CsvCell) => {
  const text = cell === undefined || cell === null ? '' : String(cell);
  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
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
