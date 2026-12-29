import Link from 'next/link';
import { Icons } from '@/components/icons';
import type { AttentionTask } from '../use-attention';

interface TaskListProps {
  tasks: AttentionTask[];
  onNavigate?: () => void;
}

// Queues with work in them, each linking to its page
export function TaskList({ tasks, onNavigate }: TaskListProps) {
  return (
    <ul className='m-0 flex list-none flex-col gap-0.5 p-0'>
      {tasks.map((task) => (
        <li key={task.key}>
          <Link
            href={task.href}
            onClick={onNavigate}
            className='hover:bg-z-hover flex pointer-coarse:min-h-11 items-center gap-2.5 rounded-xl px-2.5 py-2 text-[12px]'
          >
            <span className='bg-z-warn-soft text-z-warn-text inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[11px] font-bold'>
              {task.count ?? '?'}
            </span>
            <span className='flex-1'>
              {task.count === null ? `Không đếm được ${task.label}` : task.label}
            </span>
            <Icons.chevronRight className='text-z-muted size-3.5' aria-hidden='true' />
          </Link>
        </li>
      ))}
    </ul>
  );
}
