import { Icons } from '@/components/icons';
import {
  ZHealth,
  ZPill,
  ZTable,
  ZTd,
  ZTenantMark,
  ZTh,
  zTouchText
} from '@/components/zentrix/primitives';
import { METRIC_ORDER, PLAN_TIER_TONE } from '@/features/plans/constants';
import type { UsageMetric } from '@/features/subscriptions/api/types';
import { USAGE_METRIC_LABEL } from '@/features/subscriptions/constants';
import { cn } from '@/lib/utils';
import { NO_PLAN_LABEL, USAGE_LEVEL_LABEL } from '../constants';
import type { TenantUsageRow } from '../types';
import { UsageCellMeter } from './usage-meter';

// Null sorts by the level column
type SortColumn = UsageMetric | null;

interface UsageTableProps {
  rows: TenantUsageRow[];
  onSelect: (code: string) => void;
  sortBy: SortColumn;
  onSort: (column: SortColumn) => void;
}

const COLUMNS: { key: SortColumn; label: string }[] = [
  ...METRIC_ORDER.map((metric) => ({ key: metric, label: USAGE_METRIC_LABEL[metric] })),
  { key: null, label: 'Mức' }
];

function UsageRow({ row, onSelect }: { row: TenantUsageRow; onSelect: (code: string) => void }) {
  const name = row.tenant?.name ?? row.code;
  return (
    <tr className='cursor-pointer' onClick={() => onSelect(row.code)}>
      <ZTd>
        {/* The click reaches the row, which opens the detail */}
        <button
          type='button'
          aria-label={`Xem chi tiết mức sử dụng của ${name}`}
          className='text-z-fg flex cursor-pointer items-center gap-3 border-0 bg-transparent p-0 text-left'
        >
          <ZTenantMark initial={row.tenant?.initial ?? '?'} tone={row.tenant?.markTone} />
          <span>
            <span className='block text-[13px] font-semibold'>{name}</span>
            <span className='text-z-muted font-mono text-[11.5px]'>
              {row.tenant?.code ?? row.code}
            </span>
          </span>
        </button>
      </ZTd>
      <ZTd>
        {row.plan ? (
          <ZPill tone={PLAN_TIER_TONE[row.plan.tier]}>{row.plan.name}</ZPill>
        ) : (
          <span className='text-z-muted text-[12px]'>{NO_PLAN_LABEL}</span>
        )}
      </ZTd>
      {row.metrics.map((m) => (
        <ZTd key={m.metric}>
          <UsageCellMeter usage={m} />
        </ZTd>
      ))}
      <ZTd>
        <ZHealth level={row.level}>{USAGE_LEVEL_LABEL[row.level]}</ZHealth>
      </ZTd>
    </tr>
  );
}

export function UsageTable({ rows, onSelect, sortBy, onSort }: UsageTableProps) {
  return (
    <ZTable>
      <thead>
        <tr>
          <ZTh>Sàn</ZTh>
          <ZTh>Gói</ZTh>
          {COLUMNS.map(({ key, label }) => {
            const sorted = key === sortBy;
            return (
              <ZTh key={label} aria-sort={sorted ? 'descending' : undefined}>
                <button
                  type='button'
                  title='Sắp xếp từ cao xuống thấp'
                  onClick={() => onSort(key)}
                  className={cn(
                    'hover:text-z-fg inline-flex cursor-pointer items-center gap-1',
                    zTouchText,
                    sorted && 'text-z-fg font-semibold'
                  )}
                >
                  {label}
                  {sorted && <Icons.chevronDown className='size-3.5' aria-hidden='true' />}
                </button>
              </ZTh>
            );
          })}
        </tr>
      </thead>
      <tbody>
        {rows.length === 0 ? (
          <tr>
            <ZTd colSpan={COLUMNS.length + 2} className='text-z-muted py-10 text-center'>
              Không có sàn nào khớp bộ lọc
            </ZTd>
          </tr>
        ) : (
          rows.map((row) => <UsageRow key={row.code} row={row} onSelect={onSelect} />)
        )}
      </tbody>
    </ZTable>
  );
}
