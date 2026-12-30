import { codedErrorText } from '@/lib/api-error';

// Vietnamese reason of a refused member action
export const memberErrorText = codedErrorText(
  new Map([
    ['member_is_f0', 'người này là F0, không tạm ngưng được'],
    ['member_state_unchanged', 'người khác vừa đổi trạng thái này rồi'],
    ['member_suspended', 'người này đang bị tạm ngưng'],
    ['invalid_reason', 'lý do không được để trống và tối đa 500 ký tự']
  ])
);
