import { CSV_FILENAME, TAB_LABEL } from '../constants';
import type { WithdrawalView } from '../types';
import { downloadCsv } from '@/lib/csv';
import { chainLabel } from './labels';

const HEADER = [
  'Mã lệnh',
  'Người rút',
  'Cấp',
  'Sàn',
  'Số tiền',
  'Thực nhận',
  'Tiền tệ',
  'Ví nhận',
  'Tx hash',
  'Tạo lúc',
  'Trạng thái',
  'Trên chain'
];

export function exportWithdrawalsCsv(rows: WithdrawalView[]): void {
  downloadCsv(
    CSV_FILENAME,
    HEADER,
    rows.map((row) => [
      row.code,
      row.user.name,
      row.user.tier,
      row.tenant.name,
      row.amount.toFixed(2),
      row.netAmount.toFixed(2),
      row.currency,
      row.address,
      row.txHash,
      row.createdAt.toISOString(),
      TAB_LABEL[row.tab],
      chainLabel(row)
    ])
  );
}
