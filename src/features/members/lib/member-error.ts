import { codedErrorText } from '@/lib/api-error';

// Vietnamese reason of a refused member action
export const memberErrorText = codedErrorText(
  new Map([
    ['member_is_f0', 'đây là F0 của sàn. Hãy thay F0 trước'],
    ['member_state_unchanged', 'người khác vừa đổi trạng thái này rồi'],
    ['member_suspended', 'người này đang bị tạm ngưng'],
    ['invalid_branch', 'hai người được chọn phải là hai F1 khác nhau của cùng sàn'],
    ['tenant_has_no_f0', 'sàn chưa có F0'],
    ['invalid_reason', 'lý do không được để trống và tối đa 500 ký tự']
  ])
);
