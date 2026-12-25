import type { MemberDto } from '../api/types';

interface MoveBranchSummaryProps {
  from?: MemberDto;
  to?: MemberDto;
  // Undefined while the branch is being counted
  count?: number;
}

const BOX_CLASS =
  'border-z-line-soft bg-z-sunken rounded-[14px] border px-3.5 py-3 text-[12px] text-z-text2';

// What will happen, in full, before the admin confirms
export function MoveBranchSummary({ from, to, count }: MoveBranchSummaryProps) {
  if (!from || !to) {
    return <div className={BOX_CLASS}>Chọn hai F1 để xem bao nhiêu F2 sẽ chuyển.</div>;
  }
  if (count === undefined) return <div className={BOX_CLASS}>Đang đếm F2 của {from.name}…</div>;
  if (count === 0) {
    return <div className={BOX_CLASS}>{from.name} chưa có F2 nào nên không có gì để chuyển.</div>;
  }
  return (
    <div aria-live='polite' className={BOX_CLASS}>
      <b className='text-z-fg text-[13px]'>
        {count} F2 chuyển từ {from.name} sang {to.name}
      </b>
      <ul className='m-0 mt-1.5 list-disc space-y-1 pl-4'>
        <li>
          Chỉ lệnh <b>đóng sau lúc chuyển</b> tính hoa hồng cho {to.name}. Lệnh đóng trước đó vẫn
          tính cho {from.name}, kể cả khi sàn gửi về trễ.
        </li>
        <li>Từ lúc đó, các F2 này hưởng tỷ lệ mà {to.name} đang đặt cho F2.</li>
        <li>{from.name} vẫn là F1 và giữ nguyên số dư, nhưng không còn F2 nào.</li>
        <li>Các F2 và {to.name} nhận được thông báo.</li>
      </ul>
    </div>
  );
}
