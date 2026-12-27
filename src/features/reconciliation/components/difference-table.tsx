import { ZPill, ZTable, ZTd, ZTh, zText } from '@/components/zentrix/primitives';
import { formatDecimal } from '@/lib/decimal';
import { DIFFERENCE_META, lineKindLabel } from '../constants';
import type { DifferenceGroup } from '../lib/comparison';

const amount = (value?: string) => (value === undefined ? '—' : formatDecimal(value));

// Lines that differ, under one heading per result
export function DifferenceTable({ groups }: { groups: DifferenceGroup[] }) {
  return (
    <ZTable wrapperClassName='border-z-line-soft border-t'>
      <thead>
        <tr>
          {/* Same widths as the totals above, so the figures line up */}
          <ZTh className='min-[760px]:w-1/2'>Dòng</ZTh>
          <ZTh align='right' className='min-[760px]:w-1/4'>
            Sao kê (USD)
          </ZTh>
          <ZTh align='right'>Đã ghi nhận (USD)</ZTh>
        </tr>
      </thead>
      {groups.map(({ type, total, lines }) => (
        <tbody key={type}>
          <tr>
            <ZTd colSpan={3} className='pt-4 pb-2 whitespace-normal'>
              <ZPill tone={DIFFERENCE_META[type].tone}>
                {DIFFERENCE_META[type].label}: {total}
              </ZPill>
              {total > lines.length && (
                <span className='text-z-muted ml-2 text-[11px]'>
                  đang hiện {lines.length}/{total} dòng
                </span>
              )}
            </ZTd>
          </tr>
          {lines.map((d) => (
            <tr key={`${d.kind}-${d.ref}`}>
              <ZTd className='py-2.5 text-[12px]'>
                {lineKindLabel(d.kind)} <span className={zText.mono}>{d.ref}</span>
              </ZTd>
              <ZTd align='right' className='py-2.5'>
                {amount(d.statementUsd)}
              </ZTd>
              <ZTd align='right' className='py-2.5'>
                {amount(d.recordedUsd)}
              </ZTd>
            </tr>
          ))}
        </tbody>
      ))}
    </ZTable>
  );
}
