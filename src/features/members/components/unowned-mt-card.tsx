import { ZCard, ZCardBody, ZCardHeader, ZKv, ZPill, zText } from '@/components/zentrix/primitives';
import { formatAmount } from '@/lib/format-number';
import { cn } from '@/lib/utils';
import { UnownedMtAccountDto } from '../api/types';
import { formatShortDate } from '../constants';

interface UnownedMtCardProps {
  accounts: UnownedMtAccountDto[];
  // Current scoped tenant; generic copy when every tenant is in scope
  tenantName?: string;
}

const lastTradeLabel = (a: UnownedMtAccountDto): string =>
  a.lastTradeAt ? `lệnh gần nhất ${formatShortDate(a.lastTradeAt)}` : 'chưa có lệnh';

export function UnownedMtCard({ accounts, tenantName }: UnownedMtCardProps) {
  return (
    <ZCard aria-label='Tài khoản MT chưa có chủ'>
      <ZCardHeader
        title='Tài khoản MT chưa có chủ'
        action={<ZPill tone='warn'>{accounts.length}</ZPill>}
      />
      <ZCardBody className='gap-1.5'>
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
        {!accounts.length && (
          <p className='text-z-muted py-2 text-[12px]'>Mọi tài khoản MT đều đã có chủ.</p>
        )}
        <p className='text-z-muted mt-1.5 text-[11px]'>
          F0 đang giữ 100%. Tự gắn chủ khi khách đăng nhập bằng tài khoản {tenantName ?? 'sàn'}.
        </p>
      </ZCardBody>
    </ZCard>
  );
}
