import { ZCard, ZCardBody, ZCardHeader, zText } from '@/components/zentrix/primitives';
import { RoleSplit } from '@/components/zentrix/role-split';
import { formatDecimal } from '@/lib/decimal';
import { cn } from '@/lib/utils';
import type { TenantCommissionDto } from '../../api/types';
import { COMMISSION_30D_LABEL } from '../../constants';

// Who gets the tenant's commission of the last 30 days
export function CommissionCard({ commission: c }: { commission: TenantCommissionDto }) {
  return (
    <ZCard aria-label={COMMISSION_30D_LABEL}>
      <ZCardHeader
        title={`${COMMISSION_30D_LABEL} chia cho ai`}
        subtitle='Theo cấp của từng người lúc lệnh đóng'
      />
      <ZCardBody className='gap-3 text-[13px]'>
        <div>
          <div className={zText.mid}>
            {formatDecimal(c.net)} <span className={cn(zText.unit, 'text-[13px]')}>USD</span>
          </div>
          <div className='text-z-muted text-[11px]'>
            Trước thu hồi {formatDecimal(c.gross)}, thu hồi {formatDecimal(c.recalled)}
          </div>
        </div>
        <RoleSplit shares={c.shares} />
      </ZCardBody>
    </ZCard>
  );
}
