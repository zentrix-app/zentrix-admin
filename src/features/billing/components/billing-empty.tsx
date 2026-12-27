import Link from 'next/link';
import { Icons } from '@/components/icons';
import { ZButton, ZCard, ZCardBody } from '@/components/zentrix/primitives';
import { ADMIN_ROUTES } from '@/config/admin-nav-config';

interface BillingEmptyProps {
  // Some broker already has a plan, so there is only time to wait for
  hasPlan: boolean;
  canEdit: boolean;
}

// Neither revenue nor invoices yet: one card with the next step
export function BillingEmpty({ hasPlan, canEdit }: BillingEmptyProps) {
  return (
    <ZCard aria-label='Chưa có doanh thu'>
      <ZCardBody className='items-center gap-3 py-12 text-center'>
        <Icons.billing className='text-z-muted size-6' aria-hidden='true' />
        <h2 className='m-0 text-[15px] font-semibold'>Chưa có doanh thu và hoá đơn</h2>
        <p className='text-z-muted m-0 max-w-md text-[13px]'>
          {hasPlan
            ? 'Doanh thu hiện khi kỳ trả phí đầu tiên bắt đầu. Hoá đơn được tạo theo tháng, sau khi tháng đó kết thúc.'
            : 'Sàn được gán gói dịch vụ thì mới bắt đầu tính phí.'}
        </p>
        {!hasPlan && (
          <ZButton asChild variant={canEdit ? 'primary' : 'default'}>
            <Link href={ADMIN_ROUTES.plans}>{canEdit ? 'Gán gói cho sàn' : 'Xem gói dịch vụ'}</Link>
          </ZButton>
        )}
      </ZCardBody>
    </ZCard>
  );
}
