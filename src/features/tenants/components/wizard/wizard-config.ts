export enum WizardStep {
  INFO = 1,
  SSO = 2,
  REVIEW = 3
}

interface WizardStepMeta {
  title: string;
  hint: string;
}

export const WIZARD_STEP_META: Record<WizardStep, WizardStepMeta> = {
  [WizardStep.INFO]: { title: 'Thông tin sàn', hint: 'Tên và mã sàn' },
  [WizardStep.SSO]: { title: 'Đăng nhập SSO', hint: 'Có thể để sau' },
  [WizardStep.REVIEW]: { title: 'Kiểm tra và tạo', hint: 'Sàn mới ở trạng thái tạm ngưng' }
};

export const WIZARD_STEPS: WizardStep[] = [WizardStep.INFO, WizardStep.SSO, WizardStep.REVIEW];
