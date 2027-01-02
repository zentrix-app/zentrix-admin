'use client';

import * as React from 'react';
import { ZButton, ZCard, ZCardHeader, ZTable, ZTd, ZTh } from '@/components/zentrix/primitives';
import { formatDecimal } from '@/lib/decimal';
import { formatReportTime } from '@/lib/report-day';
import type { FeeRateDto } from '../api/types';
import { symbolLabel } from '../constants';

const FIRST_ROWS = 10;

// Ended rates: what trades closed before a change still pay
export function FeeHistoryCard({ history }: { history: FeeRateDto[] }) {
  const [all, setAll] = React.useState(false);
  if (!history.length) return null;
  const rows = all ? history : history.slice(0, FIRST_ROWS);
  return (
    <ZCard aria-label='Mức phí đã kết thúc'>
      <ZCardHeader
        title='Mức phí đã kết thúc'
        subtitle='Lệnh đóng trong khoảng thời gian nào thì tính theo mức của khoảng đó. Giờ Việt Nam.'
      />
      <ZTable cards wrapperClassName='mt-3 pb-2'>
        <thead>
          <tr>
            <ZTh>Symbol</ZTh>
            <ZTh align='right'>Phí (USD/lot)</ZTh>
            <ZTh>Từ</ZTh>
            <ZTh>Đến</ZTh>
            <ZTh>Người đặt</ZTh>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id}>
              <ZTd slot='title' className='font-semibold break-all whitespace-normal'>
                {symbolLabel(r.symbol)}
              </ZTd>
              <ZTd slot='value' align='right' className='font-semibold'>
                {formatDecimal(r.usdPerLot)}
              </ZTd>
              <ZTd slot='start' label='Từ' className='text-[12px]'>
                {formatReportTime(r.from)}
              </ZTd>
              <ZTd slot='end' label='Đến' className='text-[12px]'>
                {r.to && formatReportTime(r.to)}
              </ZTd>
              <ZTd
                slot={r.createdBy ? 'full' : 'hidden'}
                label='Người đặt'
                className='text-z-muted text-[12px] break-all whitespace-normal'
              >
                {r.createdBy}
              </ZTd>
            </tr>
          ))}
        </tbody>
      </ZTable>
      {!all && history.length > FIRST_ROWS && (
        <div className='border-z-line-soft border-t px-6 py-3 max-[760px]:px-4'>
          <ZButton size='sm' onClick={() => setAll(true)}>
            Xem cả {history.length} mức
          </ZButton>
        </div>
      )}
    </ZCard>
  );
}
