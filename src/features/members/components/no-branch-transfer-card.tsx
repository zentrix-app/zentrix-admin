import { Icons } from '@/components/icons';
import { ZCard, ZCardBody, ZIconTile } from '@/components/zentrix/primitives';

export function NoBranchTransferCard() {
  return (
    <ZCard aria-label='Chuyển nhánh'>
      <ZCardBody className='gap-2.5 px-6 py-5 max-[760px]:px-4'>
        <div className='flex items-center gap-2.5'>
          <ZIconTile size='sm'>
            <Icons.lock size={16} />
          </ZIconTile>
          <b className='text-sm font-bold'>Không chuyển nhánh</b>
        </div>
        <p className='text-z-muted text-[11px]'>
          Trader đã liên kết không đổi được đại lý. Trường hợp đặc biệt cần F0 và F1 cùng đồng ý, xử
          lý qua hỗ trợ.
        </p>
      </ZCardBody>
    </ZCard>
  );
}
