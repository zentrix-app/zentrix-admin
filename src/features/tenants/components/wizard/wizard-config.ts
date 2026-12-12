import { ONBOARDING_STEP_COUNT } from '../../constants';

export enum WizardStep {
  INFO = 1,
  SSO = 2,
  TRADE_DATA = 3,
  F0 = 4,
  OPEN = 5
}

interface WizardStepMeta {
  title: string;
  hint: (domain: string) => string;
  // Label of the "next" button that leads to this step
  nextLabel: string;
}

export const WIZARD_STEP_META: Record<WizardStep, WizardStepMeta> = {
  [WizardStep.INFO]: {
    title: 'Thông tin sàn',
    hint: (domain) => `Tên, logo, tên miền ${domain}`,
    nextLabel: 'Tiếp: Thông tin sàn'
  },
  [WizardStep.SSO]: {
    title: 'Đăng nhập SSO',
    hint: () => 'Kết nối tài khoản của sàn',
    nextLabel: 'Tiếp: Đăng nhập SSO'
  },
  [WizardStep.TRADE_DATA]: {
    title: 'Nhận dữ liệu lệnh',
    hint: () => 'Webhook và sao kê hằng ngày',
    nextLabel: 'Tiếp: Nhận dữ liệu lệnh'
  },
  [WizardStep.F0]: {
    title: 'Tổng đại lý F0',
    hint: () => 'Chọn từ đối tác sàn báo',
    nextLabel: 'Tiếp: Tổng đại lý F0'
  },
  [WizardStep.OPEN]: {
    title: 'Kiểm tra & mở',
    hint: () => 'Chạy thử rồi mở cho đại lý',
    nextLabel: 'Tiếp: Kiểm tra & mở'
  }
};

export const WIZARD_STEPS: WizardStep[] = [
  WizardStep.INFO,
  WizardStep.SSO,
  WizardStep.TRADE_DATA,
  WizardStep.F0,
  WizardStep.OPEN
];

export function parseWizardStep(value: string | undefined): WizardStep {
  const n = Number(value);
  return Number.isInteger(n) && n >= WizardStep.INFO && n <= ONBOARDING_STEP_COUNT
    ? (n as WizardStep)
    : WizardStep.INFO;
}
