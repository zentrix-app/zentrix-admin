import { downloadCsv } from '@/lib/csv';
import type { ReconciliationDto } from '../api/types';
import { DIFFERENCE_META, lineKindLabel } from '../constants';

const HEADER = ['Ngày', 'Sàn', 'Kết quả', 'Loại dòng', 'Mã', 'Sao kê (USD)', 'Đã ghi nhận (USD)'];

export function exportReconciliationCsv(
  date: string,
  rows: ReconciliationDto[],
  tenantName: (code: string) => string
): void {
  downloadCsv(
    `doi-chieu-${date}.csv`,
    HEADER,
    rows.flatMap((r) =>
      r.differences.map((d) => [
        r.date,
        tenantName(r.tenantCode),
        DIFFERENCE_META[d.type].label,
        lineKindLabel(d.kind),
        d.ref,
        d.statementUsd,
        d.recordedUsd
      ])
    )
  );
}
