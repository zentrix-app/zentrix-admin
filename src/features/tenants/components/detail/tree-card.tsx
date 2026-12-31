import Link from 'next/link';
import { Icons } from '@/components/icons';
import { Skeleton } from '@/components/ui/skeleton';
import { LoadError } from '@/components/zentrix/load-error';
import {
  ZButton,
  ZCard,
  ZCardBody,
  ZCardHeader,
  ZKv,
  ZNote
} from '@/components/zentrix/primitives';
import { ADMIN_ROUTES } from '@/config/admin-nav-config';
import { formatVnDayTime } from '@/features/statements/lib/format';
import type { QueryLike } from '@/lib/query-group';
import { timeAgo } from '@/lib/relative-time';
import type { BrokerTreeDto } from '../../api/broker-tree';
import type { TenantDto } from '../../api/types';

const SKELETON_ROWS = 4;

function BrokerReport({ tree }: { tree: BrokerTreeDto }) {
  if (!tree.lastReportedAt) {
    return (
      <ZNote>
        <Icons.zInfo className='text-z-info mt-0.5 size-4 shrink-0' aria-hidden='true' />
        <div>
          <b>Sàn chưa gửi dữ liệu tuyến (tier, parent_client_id)</b>
          <p className='text-z-muted m-0 mt-1'>
            Cây hiện tại giữ nguyên cho tới khi sàn gửi. Không sửa được cây ở đây.
          </p>
        </div>
      </ZNote>
    );
  }
  const rows = [
    {
      label: 'Báo gần nhất',
      value: `${formatVnDayTime(tree.lastReportedAt)} · ${timeAgo(tree.lastReportedAt)}`
    },
    { label: 'Khách sàn báo có cấp', value: tree.clientsTotal },
    {
      label: 'Đã vào cây',
      value: `${tree.inTree} (${tree.notSignedIn} chưa đăng nhập Zentrix)`
    },
    { label: 'Chưa vào cây', value: tree.clientsTotal - tree.inTree }
  ];
  return (
    <div>
      {rows.map((row) => (
        <ZKv key={row.label} label={row.label} value={row.value} />
      ))}
    </div>
  );
}

function ReportSkeleton() {
  return (
    <div className='grid gap-3' aria-busy='true' aria-label='Đang tải dữ liệu tuyến'>
      {Array.from({ length: SKELETON_ROWS }, (_, i) => (
        <Skeleton key={i} className='h-4 w-full' />
      ))}
    </div>
  );
}

interface TreeCardProps {
  tenant: TenantDto;
  tree?: BrokerTreeDto;
  query: Pick<QueryLike, 'error' | 'isFetching' | 'refetch'>;
}

// Today's tree next to what the broker last reported about it
export function TreeCard({ tenant, tree, query }: TreeCardProps) {
  const counts = [
    { label: 'Đại lý F1', value: tenant.f1Count },
    { label: 'Trader F2', value: tenant.f2Count - tenant.unlinkedCount },
    { label: 'Trader chưa liên kết', value: tenant.unlinkedCount }
  ];
  return (
    <ZCard aria-label='Cây đại lý' className='h-full'>
      <ZCardHeader
        title='Cây đại lý'
        subtitle='Lấy từ dữ liệu của sàn, chỉ xem'
        action={
          <ZButton asChild size='sm'>
            <Link href={ADMIN_ROUTES.members}>
              <Icons.zUsers size={16} /> Đại lý & trader
            </Link>
          </ZButton>
        }
      />
      <ZCardBody className='gap-3 text-[13px]'>
        <div className='grid gap-x-8 gap-y-5 min-[761px]:grid-cols-2'>
          <section aria-labelledby='tree-now'>
            <h3 id='tree-now' className='m-0 mb-1 text-[13px] font-semibold'>
              Cây hiện tại
            </h3>
            <div>
              {counts.map((row) => (
                <ZKv key={row.label} label={row.label} value={row.value} />
              ))}
            </div>
          </section>
          <section aria-labelledby='tree-report'>
            <h3 id='tree-report' className='m-0 mb-1 text-[13px] font-semibold'>
              Dữ liệu sàn gửi
            </h3>
            {tree ? (
              <BrokerReport tree={tree} />
            ) : query.error ? (
              <LoadError title='Không tải được dữ liệu tuyến' query={query} />
            ) : (
              <ReportSkeleton />
            )}
          </section>
        </div>
        <p className='text-z-muted m-0 text-[12px]'>
          Trader chưa liên kết là người sàn chưa báo thuộc ai. Lệnh của họ được giữ lại, chia khi
          sàn xếp nhánh.
        </p>
      </ZCardBody>
    </ZCard>
  );
}
