'use client';

import { ZButton, ZCard, ZTable } from '@/components/zentrix/primitives';
import { AgentsTableState } from '../use-agents-table';
import { AgentRow } from './agent-row';
import { AgentsToolbar } from './agents-toolbar';
import { SortHeader } from './sort-header';

interface AgentsTableCardProps {
  table: AgentsTableState;
  selectedId: string | null;
  hrefFor: (id: string) => string;
  onSelect: (id: string) => void;
}

export function AgentsTableCard({ table, selectedId, hrefFor, onSelect }: AgentsTableCardProps) {
  const { rows, visibleRows, columns } = table;
  const hasMore = visibleRows.length < rows.length;
  return (
    <ZCard aria-label='Bảng đại lý F1'>
      <AgentsToolbar table={table} />
      <ZTable cards>
        <thead>
          <tr>
            {columns.map((column) => (
              <SortHeader
                key={column.key}
                column={column}
                sort={table.sort}
                onSort={(c) => table.toggleSort(c.key)}
              />
            ))}
          </tr>
        </thead>
        <tbody>
          {visibleRows.map((agent) => (
            <AgentRow
              key={agent.id}
              agent={agent}
              tenant={table.tenantByCode.get(agent.tenantCode)}
              showTenant={table.showTenant}
              showChange={table.showChange}
              selected={agent.id === selectedId}
              href={hrefFor(agent.id)}
              onSelect={onSelect}
            />
          ))}
          {!rows.length && (
            <tr>
              <td
                colSpan={columns.length}
                className='text-z-muted col-span-full px-5 py-10 text-center text-[13px]'
              >
                {table.scoped.length
                  ? 'Không tìm thấy đại lý phù hợp.'
                  : 'Chưa có đại lý F1 nào trong phạm vi này.'}
              </td>
            </tr>
          )}
        </tbody>
      </ZTable>
      {rows.length > 0 && (
        <div className='border-z-line flex items-center justify-between border-t px-6 py-3 text-[12px] max-[760px]:px-4'>
          <span className='text-z-muted' aria-live='polite'>
            {hasMore && `${visibleRows.length} / `}
            {rows.length} đại lý
          </span>
          {hasMore && (
            <ZButton size='sm' onClick={table.showMore}>
              Xem thêm
            </ZButton>
          )}
        </div>
      )}
    </ZCard>
  );
}
