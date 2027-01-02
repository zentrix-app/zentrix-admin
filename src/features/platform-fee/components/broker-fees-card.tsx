import Link from 'next/link';
import { ZButton, ZCard, ZCardHeader, ZTable, ZTd, ZTh } from '@/components/zentrix/primitives';
import { TenantTab, tenantDetailHref } from '@/features/tenants/routes';
import { formatDecimal } from '@/lib/decimal';
import type { BrokerFeeDto } from '../api/types';

// Fee by broker, with the way to its fee table
export function BrokerFeesCard({ brokers }: { brokers: BrokerFeeDto[] }) {
  return (
    <ZCard aria-label='Phí theo sàn'>
      <ZCardHeader title='Phí theo sàn' subtitle='Đơn vị USD. Mức phí đặt ở trang của từng sàn.' />
      <ZTable cards wrapperClassName='mt-3 pb-2'>
        <thead>
          <tr>
            <ZTh>Sàn</ZTh>
            <ZTh align='right'>Đã thu</ZTh>
            <ZTh align='right'>Chờ đối soát</ZTh>
            <ZTh align='right'>
              <span className='sr-only'>Thao tác</span>
            </ZTh>
          </tr>
        </thead>
        <tbody>
          {brokers.length === 0 && (
            <tr>
              <ZTd slot='full' colSpan={4} className='text-z-muted py-10 text-center text-[13px]'>
                Chưa có phí nào. Đặt mức phí ở Sàn đối tác, mục Phí Zentrix.
              </ZTd>
            </tr>
          )}
          {brokers.map((b) => (
            <tr key={b.tenantId}>
              <ZTd slot='full' className='font-semibold break-words whitespace-normal'>
                {b.tenantName}
              </ZTd>
              <ZTd slot='full' label='Đã thu' align='right' className='font-bold'>
                {formatDecimal(b.earnedUsd)}
              </ZTd>
              <ZTd slot='start' label='Chờ đối soát' align='right'>
                {formatDecimal(b.heldUsd)}
              </ZTd>
              <ZTd slot='end' align='right'>
                <ZButton asChild size='sm'>
                  <Link
                    href={tenantDetailHref(b.tenantCode, TenantTab.FEES)}
                    aria-label={`Mức phí của ${b.tenantName}`}
                  >
                    Mức phí
                  </Link>
                </ZButton>
              </ZTd>
            </tr>
          ))}
        </tbody>
      </ZTable>
    </ZCard>
  );
}
