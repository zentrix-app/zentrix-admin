import type { EmailContent, EmailVariable } from '@/lib/services/email.types';

export type { EmailContent, EmailVariable };

export enum EmailSource {
  BACKEND = 'BACKEND',
  BROKER = 'BROKER'
}

export enum EmailStatus {
  SENT = 'SENT',
  FAILED = 'FAILED',
  SKIPPED = 'SKIPPED'
}

export interface EmailTemplateDto {
  key: string;
  name: string;
  description: string;
  source: EmailSource;
  // Carries a code or a system alert, so it cannot be switched off
  required: boolean;
  enabled: boolean;
  customized: boolean;
  content: EmailContent;
  defaultContent: EmailContent;
  variables: EmailVariable[];
  updatedAt?: string;
  updatedBy?: string;
}

export interface EmailLogDto {
  id: string;
  template: string;
  recipient: string;
  fromEmail: string;
  subject: string;
  status: EmailStatus;
  // Why it failed, or a warning on an email that did go out
  detail: string;
  isTest: boolean;
  isResend: boolean;
  resendable: boolean;
  createdAt: string;
}

export interface EmailLogFilters {
  template?: string;
  status?: EmailStatus;
  search?: string;
}

export interface EmailSettingsDto {
  fromName: string;
  fromEmail: string;
  defaultFromName: string;
  defaultFromEmail: string;
  // False while the server only pretends to send
  delivers: boolean;
  // False until the login page is connected to this console
  brokerLinked: boolean;
  updatedAt?: string;
  updatedBy?: string;
}
