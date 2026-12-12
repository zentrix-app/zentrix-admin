'use client';

import { ZSegmented } from '@/components/zentrix/primitives';
import { SearchField } from '@/features/members/components/search-field';
import {
  AGENT_COLUMN_BY_KEY,
  AGENT_SCOPE_LABEL,
  AgentScopeFilter,
  SORT_DIR_PHRASE
} from '../constants';
import { AgentsTableState } from '../use-agents-table';

const SCOPE_OPTIONS = Object.values(AgentScopeFilter).map((value) => ({
  value,
  label: AGENT_SCOPE_LABEL[value]
}));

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
    </div>
  );
}
