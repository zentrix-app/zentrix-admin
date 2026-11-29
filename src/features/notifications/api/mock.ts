// Design-aligned sample templates; replace once a template admin endpoint exists in the backend
import { NotificationTemplateDto, NotificationTemplateKey as Key, TemplateLocale } from './types';

const IGNORE_VI = 'Không phải bạn yêu cầu? Bỏ qua email này, ví sẽ không thay đổi.';
const IGNORE_EN = 'Didn’t request this? Ignore this email and your wallet stays unchanged.';

export const MOCK_TEMPLATES: NotificationTemplateDto[] = [
  {
    key: Key.WALLET_OTP,
    name: 'Mã OTP xác thực ví',
    enabled: true,
    variables: ['otp_code', 'wallet_address', 'user_name', 'tenant_name', 'expires_in'],
    highlightVariable: 'otp_code',
    content: {
      [TemplateLocale.VI]: {
        subject: 'Mã xác thực ví nhận tiền · {tenant_name}',
        body: `Chào {user_name},\n\nDùng mã dưới đây để xác thực ví {wallet_address}. Mã có hiệu lực trong {expires_in}.\n\n{otp_code}\n\n${IGNORE_VI}`
      },
      [TemplateLocale.EN]: {
        subject: 'Payout wallet verification code · {tenant_name}',
        body: `Hi {user_name},\n\nUse the code below to verify wallet {wallet_address}. It expires in {expires_in}.\n\n{otp_code}\n\n${IGNORE_EN}`
      }
    }
  },
  {
    key: Key.NEW_COMMISSION,
    name: 'Hoa hồng mới',
    enabled: true,
    variables: ['user_name', 'commission_amount', 'trade_date', 'tenant_name'],
    content: {
      [TemplateLocale.VI]: {
        subject: 'Bạn vừa nhận {commission_amount} hoa hồng · {tenant_name}',
        body: 'Chào {user_name},\n\nHoa hồng ngày {trade_date} đã được ghi nhận: {commission_amount}.\n\nSố dư sẵn sàng rút về ví USDT bất cứ lúc nào.'
      },
      [TemplateLocale.EN]: {
        subject: 'You earned {commission_amount} commission · {tenant_name}',
        body: 'Hi {user_name},\n\nYour commission for {trade_date} has been credited: {commission_amount}.\n\nYour balance can be withdrawn to your USDT wallet anytime.'
      }
    }
  },
  {
    key: Key.WITHDRAWAL_SUCCESS,
    name: 'Rút tiền thành công',
    enabled: true,
    variables: ['user_name', 'receive_amount', 'wallet_address', 'tx_hash', 'tenant_name'],
    content: {
      [TemplateLocale.VI]: {
        subject: 'Đã chuyển {receive_amount} USDT về ví của bạn',
        body: 'Chào {user_name},\n\nLệnh rút {receive_amount} USDT về ví {wallet_address} đã thành công.\n\nMã giao dịch: {tx_hash}'
      },
      [TemplateLocale.EN]: {
        subject: '{receive_amount} USDT sent to your wallet',
        body: 'Hi {user_name},\n\nYour withdrawal of {receive_amount} USDT to {wallet_address} succeeded.\n\nTransaction hash: {tx_hash}'
      }
    }
  },
  {
    key: Key.WITHDRAWAL_FAILED_REFUNDED,
    name: 'Rút tiền thất bại, đã hoàn',
    enabled: true,
    variables: ['user_name', 'withdrawal_id', 'receive_amount', 'reason', 'tenant_name'],
    content: {
      [TemplateLocale.VI]: {
        subject: 'Lệnh rút {withdrawal_id} chưa thành công, đã hoàn tiền',
        body: 'Chào {user_name},\n\nLệnh rút {withdrawal_id} ({receive_amount} USDT) không thực hiện được: {reason}.\n\nSố tiền đã được hoàn lại vào số dư của bạn.'
      },
      [TemplateLocale.EN]: {
        subject: 'Withdrawal {withdrawal_id} failed and was refunded',
        body: 'Hi {user_name},\n\nWithdrawal {withdrawal_id} ({receive_amount} USDT) could not be completed: {reason}.\n\nThe amount has been returned to your balance.'
      }
    }
  },
  {
    key: Key.COMMISSION_CLAWBACK,
    name: 'Sàn thu hồi hoa hồng',
    enabled: true,
    variables: ['user_name', 'commission_amount', 'trade_date', 'reason', 'tenant_name'],
    content: {
      [TemplateLocale.VI]: {
        subject: '{tenant_name} điều chỉnh hoa hồng ngày {trade_date}',
        body: 'Chào {user_name},\n\n{tenant_name} đã thu hồi {commission_amount} hoa hồng ngày {trade_date}. Lý do: {reason}.\n\nSố dư của bạn đã được cập nhật tương ứng.'
      },
      [TemplateLocale.EN]: {
        subject: '{tenant_name} adjusted your commission for {trade_date}',
        body: 'Hi {user_name},\n\n{tenant_name} reversed {commission_amount} of commission for {trade_date}. Reason: {reason}.\n\nYour balance has been updated accordingly.'
      }
    }
  },
  {
    key: Key.TRADER_LINKED,
    name: 'Trader mới liên kết',
    enabled: false,
    variables: ['user_name', 'trader_name', 'tenant_name'],
    content: {
      [TemplateLocale.VI]: {
        subject: '{trader_name} vừa liên kết dưới mã của bạn',
        body: 'Chào {user_name},\n\n{trader_name} đã liên kết tài khoản {tenant_name} qua mã giới thiệu của bạn.'
      },
      [TemplateLocale.EN]: {
        subject: '{trader_name} just joined under your code',
        body: 'Hi {user_name},\n\n{trader_name} linked a {tenant_name} account using your referral code.'
      }
    }
  }
];
