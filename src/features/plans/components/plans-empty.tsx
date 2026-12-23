import { Icons } from '@/components/icons';
import { ZButton, ZCard, ZCardBody } from '@/components/zentrix/primitives';

// First visit: no plan exists until a super admin creates one
export function PlansEmpty({ onCreate }: { onCreate?: () => void }) {
  return (
    <ZCard aria-label='Chưa có gói dịch vụ'>
      <ZCardBody className='items-center gap-3 py-12 text-center'>
        <Icons.product className='text-z-muted size-6' aria-hidden='true' />
        <h2 className='m-0 text-[15px] font-semibold'>Chưa có gói dịch vụ nào</h2>
        <p className='text-z-muted m-0 max-w-md text-[13px]'>
          Tạo gói đầu tiên với giá và hạn mức, sau đó gán cho từng sàn để bắt đầu lập hoá đơn.
        </p>
        {onCreate && (
          <ZButton variant='primary' onClick={onCreate}>
            <Icons.add aria-hidden='true' /> Tạo gói
          </ZButton>
        )}
      </ZCardBody>
    </ZCard>
  );
}
