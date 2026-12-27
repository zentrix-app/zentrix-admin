'use client';

import * as React from 'react';
import { Icons } from '@/components/icons';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { LoadErrorNote } from '@/components/zentrix/load-error';
import { cn } from '@/lib/utils';
import { useAttention } from '../use-attention';
import { NoticeList } from './notice-list';
import { TaskList } from './task-list';

// Waiting work and live warnings; it informs and never blocks anything
export function NoticeBell() {
  const [open, setOpen] = React.useState(false);
  const { tasks, notices, query, failed, summary, waiting, critical, tenantName, canOpen } =
    useAttention();
  const close = () => setOpen(false);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type='button'
          aria-label={summary}
          title={summary}
          className='border-z-line bg-z-surface text-z-text2 hover:bg-z-hover hover:text-z-fg relative inline-flex size-[34px] pointer-coarse:size-11 shrink-0 cursor-pointer items-center justify-center rounded-xl border'
        >
          <Icons.zBell size={16} />
          {waiting && (
            <span
              className={cn(
                'absolute top-[7px] right-2 size-2 rounded-full shadow-[0_0_0_2px_var(--z-surface)]',
                critical ? 'bg-z-down' : 'bg-z-badge'
              )}
            />
          )}
        </button>
      </PopoverTrigger>
      <PopoverContent
        align='end'
        aria-label='Việc cần xử lý'
        className='bg-z-surface border-z-line text-z-fg shadow-z-pop flex max-h-[70vh] w-[360px] max-w-[calc(100vw-32px)] flex-col gap-1 overflow-y-auto rounded-2xl p-2'
      >
        <h2 className='m-0 px-2.5 pt-2 pb-1 text-[13px] font-semibold'>{summary}</h2>
        <TaskList tasks={tasks} onNavigate={close} />
        {failed && <LoadErrorNote title='Không tải được cảnh báo.' query={query} />}
        <NoticeList
          notices={notices}
          tenantName={tenantName}
          canOpen={canOpen}
          onNavigate={close}
        />
      </PopoverContent>
    </Popover>
  );
}
