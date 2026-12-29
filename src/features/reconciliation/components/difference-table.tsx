import { ZPill, ZTable, ZTd, ZTh, zText } from '@/components/zentrix/primitives';
import { formatDecimal } from '@/lib/decimal';
import { cn } from '@/lib/utils';
import type { DifferenceDto } from '../api/types';
import { DIFFERENCE_META, lineKindLabel } from '../constants';

const amount = (value?: string) => (value === undefined ? '—' : formatDecimal(value));

export function DifferenceTable({ rows }: { rows: DifferenceDto[] }) {
  return (
    <ZTable>
      <thead>
        <tr>
          <ZTh>Kết quả</ZTh>
          <ZTh className='max-[760px]:hidden'>Loại dòng</ZTh>
          <ZTh className='max-[760px]:hidden'>Mã</ZTh>
          <ZTh align='right'>Sao kê</ZTh>
          <ZTh align='right'>Đã ghi nhận</ZTh>
        </tr>
      </thead>
      <tbody>
        {rows.map((d) => {
          const meta = DIFFERENCE_META[d.type];
          return (
            <tr key={`${d.type}-${d.kind}-${d.ref}`}>
              <ZTd>
                <ZPill tone={meta.tone}>{meta.label}</ZPill>
                {/* Phones have no room for the two columns that follow */}
                <span className='text-z-muted mt-1 hidden text-[11px] max-[760px]:block'>
                  {lineKindLabel(d.kind)} <span className={zText.mono}>{d.ref}</span>
                </span>
              </ZTd>
              <ZTd className='text-[12px] max-[760px]:hidden'>{lineKindLabel(d.kind)}</ZTd>
              <ZTd className={cn(zText.mono, 'text-[12px] max-[760px]:hidden')}>{d.ref}</ZTd>
              <ZTd align='right'>{amount(d.statementUsd)}</ZTd>
              <ZTd align='right'>{amount(d.recordedUsd)}</ZTd>
            </tr>
          );
        })}
      </tbody>
    </ZTable>
  );
}
