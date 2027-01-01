import { z } from 'zod';
import { TOTP_LENGTH } from './totp-input';

export enum LoginStep {
  CREDENTIALS = 'credentials',
  TOTP = 'totp'
}

export const credentialsSchema = z.object({
  email: z.string().trim().min(1, 'Vui lòng nhập Email').email('Email không đúng định dạng'),
  password: z.string().min(1, 'Vui lòng nhập Mật khẩu')
});

export type Credentials = z.infer<typeof credentialsSchema>;

export const STEP_COPY: Record<LoginStep, { title: string; description: string }> = {
  [LoginStep.CREDENTIALS]: {
    title: 'Đăng nhập quản trị',
    description: 'Dành cho đội vận hành Zentrix và sàn đối tác đã được cấp tài khoản.'
  },
  [LoginStep.TOTP]: {
    title: 'Nhập mã xác thực',
    description: `Mở ứng dụng xác thực (Google Authenticator, 1Password…) và nhập mã ${TOTP_LENGTH} số.`
  }
};
