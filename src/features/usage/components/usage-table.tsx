import { Icons } from '@/components/icons';
import {
  ZHealth,
  ZPill,
  ZTable,
  ZTd,
  ZTenantMark,
  ZTh,
  zText,
  zTextCol,
  zTouchText
} from '@/components/zentrix/primitives';
import { METRIC_ORDER, PLAN_TIER_TONE } from '@/features/plans/constants';
import type { UsageMetric } from '@/features/subscriptions/api/types';
import { USAGE_METRIC_LABEL } from '@/features/subscriptions/constants';
import { cn } from '@/lib/utils';
import { NO_PLAN_LABEL, USAGE_LEVEL_LABEL } from '../constants';
import type { TenantUsageRow } from '../types';
import { UsageCellMeter } from './usage-meter';

// Column the active KPI sorts by; null highlights the level column
type SortColumn = UsageMetric | null;

interface UsageTableProps {
  rows: TenantUsageRow[];
  onSelect: (code: string) => void;
  sortBy: SortColumn;
}

// Sorted column tint
const HIGHLIGHT_CELL = 'bg-z-primary-softer';
const HIGHLIGHT_HEAD = 'bg-z-primary-softer text-z-fg font-semibold';

function UsageRow({
  row,
  onSelect,
  sortBy
}: {
  row: TenantUsageRow;
  onSelect: (code: string) => void;
  sortBy: SortColumn;
}) {
  const name = row.tenant?.name ?? row.code;
  return (
    <tr>
      <ZTd>
        <button
          type='button'
          onClick={() => onSelect(row.code)}
          className='text-z-fg flex cursor-pointer items-center gap-3 border-0 bg-transparent p-0 text-left pointer-coarse:min-h-11'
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
        <ZTd key={m.metric} className={cn(m.metric === sortBy && HIGHLIGHT_CELL)}>
          <UsageCellMeter usage={m} />
        </ZTd>
      ))}
      <ZTd className={cn(sortBy === null && HIGHLIGHT_CELL)}>
        <ZHealth level={row.level}>{USAGE_LEVEL_LABEL[row.level]}</ZHealth>
      </ZTd>
      <ZTd align='right'>
        <button
          type='button'
          onClick={() => onSelect(row.code)}
          aria-label={`Xem chi tiết mức sử dụng của ${name}`}
          className={cn(
            zText.link,
            zTouchText,
            'inline-flex cursor-pointer items-center gap-1 border-0 bg-transparent p-0 text-[13px]'
          )}
        >
          Chi tiết <Icons.zChevronRight size={14} aria-hidden='true' />
        </button>
      </ZTd>
    </tr>
  );
}

export function UsageTable({ rows, onSelect, sortBy }: UsageTableProps) {
  return (
    <ZTable>
      <thead>
        <tr>
          <ZTh className={zTextCol}>Sàn</ZTh>
          <ZTh>Gói</ZTh>
          {METRIC_ORDER.map((metric) => (
            <ZTh
              key={metric}
              className={cn(metric === sortBy && HIGHLIGHT_HEAD)}
              aria-sort={metric === sortBy ? 'descending' : undefined}
            >
              {USAGE_METRIC_LABEL[metric]}
            </ZTh>
          ))}
          <ZTh
            className={cn(sortBy === null && HIGHLIGHT_HEAD)}
            aria-sort={sortBy === null ? 'descending' : undefined}
          >
            Mức
          </ZTh>
          <ZTh align='right'>
            <span className='sr-only'>Hành động</span>
          </ZTh>
        </tr>
      </thead>
      <tbody>
        {rows.length === 0 ? (
          <tr>
            <ZTd colSpan={METRIC_ORDER.length + 4} className='text-z-muted py-10 text-center'>
              Không có sàn nào khớp bộ lọc
            </ZTd>
          </tr>
        ) : (
          rows.map((row) => (
            <UsageRow key={row.code} row={row} onSelect={onSelect} sortBy={sortBy} />
          ))
        )}
      </tbody>
    </ZTable>
  );
}
