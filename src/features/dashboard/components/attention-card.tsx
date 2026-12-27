'use client';

import * as React from 'react';
import { LoadErrorNote } from '@/components/zentrix/load-error';
import { ZButton, ZCard, ZCardHeader } from '@/components/zentrix/primitives';
import { NoticeList } from '@/features/notices/components/notice-list';
import { TaskList } from '@/features/notices/components/task-list';
import { useAttention } from '@/features/notices/use-attention';
import type { TenantDto } from '@/features/tenants/api/types';

interface AttentionCardProps {
  tenant?: TenantDto;
  // Key of a notice this screen already tells elsewhere
  omit?: string;
}

// Critical warnings come first, so the short list never hides one behind a mild one
const NOTICE_TOP = 3;

// What an admin has to act on, above the figures; follows the sidebar tenant
export function AttentionCard({ tenant, omit }: AttentionCardProps) {
  const { tasks, notices, query, failed, summary, tenantName, canOpen } = useAttention({
    tenant,
    omit
  });
  const [expanded, setExpanded] = React.useState(false);
  const shown = expanded ? notices : notices.slice(0, NOTICE_TOP);
  const hasNotices = failed || notices.length > 0;

  return (
    <ZCard aria-label='Cần xử lý' className='pb-4'>
      <ZCardHeader title='Cần xử lý' subtitle={summary} />
      {(tasks.length > 0 || hasNotices) && (
        <div className='mt-2 grid auto-cols-fr gap-x-4 gap-y-2 px-3.5 min-[900px]:grid-flow-col max-[760px]:px-2'>
          {tasks.length > 0 && <TaskList tasks={tasks} />}
          {hasNotices && (
            <div className='flex min-w-0 flex-col items-start gap-1'>
              {failed && <LoadErrorNote title='Không tải được cảnh báo.' query={query} />}
              <NoticeList notices={shown} tenantName={tenantName} canOpen={canOpen} />
              {notices.length > NOTICE_TOP && (
                <ZButton
                  type='button'
                  size='sm'
                  className='ml-2.5'
                  aria-expanded={expanded}
                  onClick={() => setExpanded((v) => !v)}
                >
                  {expanded ? 'Thu gọn' : `Xem thêm ${notices.length - NOTICE_TOP} cảnh báo`}
                </ZButton>
              )}
            </div>
          )}
        </div>
      )}
    </ZCard>
  );
}
