import { Icons } from '@/components/icons';
import { SettleBanner } from '@/features/withdrawals/components/settle-dialog-shell';
import { CONNECTION_DELAY_NOTE } from '../../constants';
import { CopyField } from '../shared/copy-field';
import { LABEL_CLASS } from '../wizard/field-styles';

export function WebhookSecretReveal({ secret }: { secret: string }) {
  return (
    <>
      <SettleBanner tone='up' icon={<Icons.zInfo />}>
        Khóa này <b className='text-z-fg'>chỉ hiện một lần</b>. Sao chép và gửi cho đội kỹ thuật của
        sàn qua kênh riêng. Nếu mất, phải tạo khóa mới. {CONNECTION_DELAY_NOTE}
      </SettleBanner>
      <div>
        <label htmlFor='webhook-secret' className={LABEL_CLASS}>
          Khóa ký
        </label>
        <CopyField id='webhook-secret' value={secret} label='khóa webhook' />
      </div>
    </>
  );
}
