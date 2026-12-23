import { ConnectionPart } from '../../api/connection';
import { TenantBanner } from '../shared/tenant-banner';

const SERVER_CONFIG_NOTE =
  'Nếu sàn đang chạy bằng cấu hình trên máy chủ, lần lưu đầu tiên ở trang này sẽ thay toàn bộ cấu hình đó. Phần còn thiếu sẽ ngừng hoạt động cho tới khi được điền.';

const PART_TEXT: Record<ConnectionPart, string> = {
  [ConnectionPart.WEBHOOK_SECRET]: 'Khóa webhook: chưa có thì lệnh sàn gửi về bị từ chối.',
  [ConnectionPart.STATEMENT_URL]: 'Địa chỉ sao kê: chưa có thì không tự kéo được sao kê.',
  [ConnectionPart.STATEMENT_TOKEN]: 'Token sao kê: chưa có thì không tự kéo được sao kê.'
};

interface MissingPartsNoteProps {
  parts: ConnectionPart[];
  // A saved connection already replaced any server config
  saved: boolean;
}

export function MissingPartsNote({ parts, saved }: MissingPartsNoteProps) {
  if (parts.length === 0) return null;
  return (
    <TenantBanner>
      <b className='text-z-fg'>Chưa cấu hình tại đây</b>
      <ul className='my-1 list-disc pl-4'>
        {parts.map((part) => (
          <li key={part}>{PART_TEXT[part]}</li>
        ))}
      </ul>
      {!saved && SERVER_CONFIG_NOTE}
    </TenantBanner>
  );
}
