import type { TenantF0Dto } from '../../api/types';

interface ReplaceF0ConsequencesProps {
  current: TenantF0Dto;
  nextName: string;
  // Absent: the old code moves to the new F0
  newCode?: string;
}

// Everything that changes and everything that does not, before the admin confirms
export function ReplaceF0Consequences({ current, nextName, newCode }: ReplaceF0ConsequencesProps) {
  return (
    <>
      <b className='text-z-fg'>Khi thay F0:</b>
      <ul className='m-0 mt-1 list-disc space-y-1 pl-4'>
        <li>
          {nextName} nhận phần F0, gồm cả lệnh của tài khoản chưa có chủ, cho mọi lệnh đóng từ lúc
          thay.
        </li>
        <li>
          Lệnh đóng trước đó vẫn tính cho {current.name}, kể cả khi sàn gửi về trễ hoặc thu hồi.
        </li>
        <li>Các F1, F2 giữ nguyên vị trí và tỷ lệ hoa hồng.</li>
        <li>
          {current.name} trở thành trader chưa liên kết, không còn mã giới thiệu, giữ nguyên số dư.
        </li>
        <li>
          {newCode === undefined
            ? `Mã ${current.referralCode} chuyển sang ${nextName}, link giới thiệu cũ vẫn dùng được.`
            : `Mã ${current.referralCode} ngừng dùng được, F1 mới phải đăng ký bằng mã mới.`}
        </li>
        <li>Không có nút hoàn tác.</li>
      </ul>
    </>
  );
}
