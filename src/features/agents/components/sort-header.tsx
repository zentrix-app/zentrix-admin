import { Icons } from '@/components/icons';
import { ZTh } from '@/components/zentrix/primitives';
import { cn } from '@/lib/utils';
import { AgentColumn, SortDir } from '../constants';
import { AgentSort } from '../utils';

interface SortHeaderProps {
  column: AgentColumn;
  sort: AgentSort;
  onSort: (column: AgentColumn) => void;
}

const SORT_ICON = { [SortDir.ASC]: Icons.chevronUp, [SortDir.DESC]: Icons.chevronDown } as const;
const ARIA_SORT: Record<SortDir, 'ascending' | 'descending'> = {
  [SortDir.ASC]: 'ascending',
  [SortDir.DESC]: 'descending'
};

// Canvas `.sorth`: header button that toggles the column sort
export function SortHeader({ column, sort, onSort }: SortHeaderProps) {
  const active = sort.key === column.key;
  const Icon = SORT_ICON[sort.dir];
  return (
    <ZTh
      align={column.numeric ? 'right' : 'left'}
      aria-sort={active ? ARIA_SORT[sort.dir] : 'none'}
    >
      <button
        type='button'
        onClick={() => onSort(column)}
        className={cn(
          'hover:text-z-fg focus-visible:outline-z-primary inline-flex cursor-pointer items-center gap-1 rounded border-0 bg-transparent p-0 focus-visible:outline-2',
          active && 'text-z-fg font-semibold'
        )}
      >
        {column.label}
        {active && <Icon size={12} strokeWidth={2.2} aria-hidden='true' />}
      </button>
    </ZTh>
  );
}
