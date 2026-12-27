'use client';

import { Icons } from '@/components/icons';
import { ZButton, ZSegmented } from '@/components/zentrix/primitives';
import { ZSelect } from '@/components/zentrix/z-select';
import { SearchField } from '@/features/members/components/search-field';
import {
  AGENT_COLUMN_BY_KEY,
  AGENT_COLUMNS,
  AGENT_SCOPE_LABEL,
  AgentScopeFilter,
  type AgentSortKey,
  SORT_DIR_PHRASE,
  SortDir
} from '../constants';
import { AgentsTableState } from '../use-agents-table';

const SCOPE_OPTIONS = Object.values(AgentScopeFilter).map((value) => ({
  value,
  label: AGENT_SCOPE_LABEL[value]
}));

const SORT_OPTIONS = AGENT_COLUMNS.map((c) => ({ value: c.key, label: `Sắp theo ${c.phrase}` }));

// Phones have no column headers to sort by
function PhoneSort({ table }: { table: AgentsTableState }) {
  const { key, dir } = table.sort;
  const Icon = dir === SortDir.ASC ? Icons.chevronUp : Icons.chevronDown;
  return (
    <div className='flex w-full gap-2 min-[760px]:hidden'>
      <ZSelect
        size='sm'
        ariaLabel='Sắp xếp theo'
        value={key}
        onValueChange={(next) => table.toggleSort(next as AgentSortKey)}
        options={SORT_OPTIONS}
        className='flex-1'
      />
      <ZButton
        onClick={() => table.toggleSort(key)}
        aria-label={`Đang ${SORT_DIR_PHRASE[dir]}, bấm để đảo chiều`}
      >
        <Icon aria-hidden='true' />
      </ZButton>
    </div>
  );
}

export function AgentsToolbar({ table }: { table: AgentsTableState }) {
  const column = AGENT_COLUMN_BY_KEY.get(table.sort.key);
  return (
    <div className='border-z-line flex flex-wrap items-center gap-2.5 border-b px-[18px] py-3.5 max-[760px]:px-4'>
      <SearchField
        value={table.query}
        onValueChange={table.setQuery}
        label='Tìm đại lý'
        placeholder='Tìm đại lý, mã giới thiệu'
        className='max-w-[360px] flex-[1_1_240px]'
      />
      <span className='text-z-muted text-[11px]' aria-live='polite'>
        {table.rows.length} đại lý · sắp theo {column?.phrase}, {SORT_DIR_PHRASE[table.sort.dir]}
      </span>
      <span className='flex-1' />
      <ZSegmented
        size='xs'
        ariaLabel='Phạm vi'
        value={table.scopeFilter}
        onValueChange={table.setScopeFilter}
        options={SCOPE_OPTIONS}
      />
      <PhoneSort table={table} />
    </div>
  );
}
