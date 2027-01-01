import { Icons } from '@/components/icons';
import { ZNote } from '@/components/zentrix/primitives';
import { cn } from '@/lib/utils';
import type { SystemIssue } from '../utils/issues';

export function SystemIssues({ issues }: { issues: SystemIssue[] }) {
  if (issues.length === 0) {
    return (
      <ZNote className='border-z-up-soft bg-z-up-soft text-z-up-text items-center'>
        <Icons.circleCheck className='size-4 shrink-0' aria-hidden='true' />
        <span>Không có việc gì cần xử lý.</span>
      </ZNote>
    );
  }
  return (
    <ul aria-label='Cần xử lý' className='m-0 flex list-none flex-col gap-2 p-0'>
      {issues.map((issue) => (
        <li key={issue.key}>
          <ZNote
            className={cn(
              'items-center',
              issue.critical
                ? 'border-z-down-soft bg-z-down-soft text-z-down-text font-semibold'
                : 'border-z-warn-soft bg-z-warn-soft text-z-warn-text'
            )}
          >
            <Icons.alertCircle className='size-4 shrink-0' aria-hidden='true' />
            <span className='min-w-0 flex-1 break-words'>{issue.text}</span>
          </ZNote>
        </li>
      ))}
    </ul>
  );
}
