import { ZCard, ZCardBody, ZCardHeader, ZPill, zText } from '@/components/zentrix/primitives';
import { formatVnDayTime } from '@/features/statements/lib/format';
import { cn } from '@/lib/utils';
import { BROKER_TREE_PROBLEM_LIMIT, type TreeProblemDto } from '../../api/broker-tree';

function ProblemRow({ problem: p }: { problem: TreeProblemDto }) {
  return (
    <li className='border-z-line-soft grid gap-x-6 gap-y-1.5 border-t py-3 first:border-t-0 min-[761px]:grid-cols-[minmax(0,1fr)_minmax(0,2fr)_auto] min-[761px]:items-center'>
      <div className='min-w-0'>
        <div className='flex items-center gap-2'>
          <b className='min-w-0 truncate font-semibold'>{p.name ?? p.clientId}</b>
          {p.tier && <ZPill>{p.tier}</ZPill>}
        </div>
        {p.name && (
          <div className={cn(zText.mono, 'text-z-muted text-[11.5px] break-all')}>{p.clientId}</div>
        )}
      </div>
      <p className='text-z-text2 m-0 break-words'>{p.reason}</p>
      {p.reportedAt && (
        <span className='num text-z-muted text-[12px]'>
          Sàn báo {formatVnDayTime(p.reportedAt)}
        </span>
      )}
    </li>
  );
}

// Clients whose reported position cannot be applied; only the broker can correct them
export function TreeProblemsCard({ problems }: { problems: TreeProblemDto[] }) {
  const capped = problems.length >= BROKER_TREE_PROBLEM_LIMIT;
  return (
    <ZCard aria-label='Khách chưa xếp được vào cây'>
      <ZCardHeader
        title='Khách chưa xếp được vào cây'
        subtitle='Sàn cần sửa dữ liệu rồi gửi lại. Hệ thống tự thử lại, bạn không cần làm gì ở đây.'
        action={
          <ZPill tone='warn'>
            {capped ? `${BROKER_TREE_PROBLEM_LIMIT} khách mới nhất` : problems.length}
          </ZPill>
        }
      />
      <ZCardBody className='text-[13px]'>
        <ul className='m-0 list-none p-0'>
          {problems.map((p) => (
            <ProblemRow key={p.clientId} problem={p} />
          ))}
        </ul>
      </ZCardBody>
    </ZCard>
  );
}
