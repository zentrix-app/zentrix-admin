import { ZButton } from '@/components/zentrix/primitives';
import { TenantBanner } from '../shared/tenant-banner';

export interface ServerValue {
  label: string;
  value: string;
}

interface EditConflictNoticeProps {
  // The values another admin saved meanwhile
  items: ServerValue[];
  onLoadServer: () => void;
  onKeepMine: () => void;
}

// Saving stays off until the admin picks one of the two
export function EditConflictNotice({ items, onLoadServer, onKeepMine }: EditConflictNoticeProps) {
  return (
    <div role='alert'>
      <TenantBanner className='mb-4'>
        <b className='text-z-fg'>Người khác vừa đổi mục này trong lúc bạn đang sửa</b>
        <ul className='my-1 list-disc pl-4'>
          {items.map(({ label, value }) => (
            <li key={label} className='break-all'>
              {label} hiện là: <b className='text-z-fg'>{value}</b>
            </li>
          ))}
        </ul>
        Nếu giữ phần bạn sửa, chỉ các ô bạn đã đổi được ghi đè khi lưu, các ô khác lấy giá trị mới.
        <div className='mt-2.5 flex flex-wrap gap-2'>
          <ZButton size='sm' onClick={onLoadServer}>
            Bỏ phần tôi sửa
          </ZButton>
          <ZButton size='sm' onClick={onKeepMine}>
            Giữ phần tôi sửa
          </ZButton>
        </div>
      </TenantBanner>
    </div>
  );
}
