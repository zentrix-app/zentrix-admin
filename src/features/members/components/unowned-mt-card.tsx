import { ZCard, ZCardBody, ZCardHeader, ZKv, ZPill, zText } from '@/components/zentrix/primitives';
import { LoadError } from '@/components/zentrix/load-error';
import { formatAmount } from '@/lib/format-number';
import type { QueryLike } from '@/lib/query-group';
import { cn } from '@/lib/utils';
import { UnownedMtAccountDto } from '../api/types';
import { formatShortDate } from '../constants';

interface UnownedMtCardProps {
  query: Pick<QueryLike, 'error' | 'isFetching' | 'refetch'>;
  accounts: UnownedMtAccountDto[];
  // Current scoped tenant; generic copy when every tenant is in scope
  tenantName?: string;
  className?: string;
}

const lastTradeLabel = (a: UnownedMtAccountDto): string =>
  a.lastTradeAt ? `lệnh gần nhất ${formatShortDate(a.lastTradeAt)}` : 'chưa có lệnh';

// As many columns as the card is wide: it sits beside the table or takes the full row below it
const LIST_CLASS =
  'grid gap-x-10 @2xl:grid-cols-2 @2xl:[&>:nth-child(2)]:border-t-0 @5xl:grid-cols-3 @5xl:[&>:nth-child(3)]:border-t-0';

export function UnownedMtCard({ query, accounts, tenantName, className }: UnownedMtCardProps) {
  return (
    <ZCard aria-label='Tài khoản MT chưa có chủ' className={cn('self-start', className)}>
      <ZCardHeader
        title='Tài khoản MT chưa có chủ'
        action={!query.error && <ZPill tone='warn'>{accounts.length}</ZPill>}
      />
      <ZCardBody className='@container gap-1.5'>
        <div className={LIST_CLASS}>
          {accounts.map((a) => (
            <ZKv
              key={a.account}
              label={
                <span className='text-z-fg'>
                  <span className={cn(zText.mono, 'font-bold')}>{a.account}</span>
                  <span className='text-z-muted block text-[11px]'>
                    {a.platform} · {lastTradeLabel(a)}
                  </span>
                </span>
              }
              value={<span className='text-[12px]'>{formatAmount(a.monthLots)}</span>}
            />
          ))}
        </div>
        {!!query.error && (
          <LoadError title='Không tải được tài khoản MT chưa có chủ' query={query} />
        )}
        {!query.error && !accounts.length && (
          <p className='text-z-muted py-2 text-[12px]'>Mọi tài khoản MT đều đã có chủ.</p>
        )}
        <p className='text-z-muted mt-1.5 text-[11px]'>
          Lệnh của các tài khoản này đang chờ, chưa chia cho ai. Tự gắn chủ và chia khi{' '}
          {tenantName ?? 'sàn'} báo khách đó thuộc nhánh nào.
        </p>
      </ZCardBody>
    </ZCard>
  );
}
