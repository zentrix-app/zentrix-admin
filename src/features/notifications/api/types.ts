export enum NotificationTemplateKey {
  WALLET_OTP = 'WALLET_OTP',
  NEW_COMMISSION = 'NEW_COMMISSION',
  WITHDRAWAL_SUCCESS = 'WITHDRAWAL_SUCCESS',
  WITHDRAWAL_FAILED_REFUNDED = 'WITHDRAWAL_FAILED_REFUNDED',
  COMMISSION_CLAWBACK = 'COMMISSION_CLAWBACK',
  TRADER_LINKED = 'TRADER_LINKED'
}

export enum TemplateLocale {
  VI = 'vi',
  EN = 'en'
}

export interface TemplateContent {
  subject: string;
  body: string;
}

export interface NotificationTemplateDto {
  key: NotificationTemplateKey;
  name: string;
  enabled: boolean;
  // Placeholder names usable as {name} in subject and body
  variables: string[];
  // A paragraph made only of this placeholder renders as a highlighted code block
  highlightVariable?: string;
  content: Record<TemplateLocale, TemplateContent>;
}

export type TemplateValues = Record<string, string>;
