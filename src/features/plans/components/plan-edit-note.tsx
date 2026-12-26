import { Icons } from '@/components/icons';
import { ZNote } from '@/components/zentrix/primitives';

const EFFECTS = [
  'Giá mới tính từ kỳ kế tiếp; gói trả theo năm tính từ lần gia hạn.',
  'Tỷ lệ chia sẻ doanh thu mới áp dụng cho lệnh đóng từ lúc lưu.',
  'Sàn có giá thoả thuận không bị ảnh hưởng nếu bạn chỉ sửa giá.',
  'Hoá đơn đã tạo không đổi.'
];

// What saving an existing plan changes for the tenants on it
export function PlanEditNote({ tenantCount }: { tenantCount: number }) {
  return (
    <ZNote>
      <Icons.info className='text-z-muted mt-px size-4 shrink-0' aria-hidden='true' />
      <div className='text-z-text2'>
        <p className='m-0 font-semibold'>
          {tenantCount > 0
            ? `${tenantCount} sàn đang dùng gói này. Khi bạn lưu:`
            : 'Chưa có sàn nào dùng gói này. Với sàn đang dùng gói, khi bạn lưu:'}
        </p>
        <ul className='m-0 mt-1 list-disc pl-4'>
          {EFFECTS.map((effect) => (
            <li key={effect}>{effect}</li>
          ))}
        </ul>
      </div>
    </ZNote>
  );
}
