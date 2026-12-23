import type { EmailLogRaw, EmailSettingsRaw, EmailTemplateRaw } from '@/lib/services/email.types';
import {
  EmailSource,
  EmailStatus,
  type EmailLogDto,
  type EmailSettingsDto,
  type EmailTemplateDto
} from './types';

const REAL_PROVIDER = 'smtp';
const STATUSES = new Set<string>(Object.values(EmailStatus));

export const toEmailTemplate = (raw: EmailTemplateRaw): EmailTemplateDto => ({
  key: raw.key,
  name: raw.name,
  description: raw.description,
  source: raw.source === EmailSource.BROKER ? EmailSource.BROKER : EmailSource.BACKEND,
  required: raw.required,
  enabled: raw.enabled,
  customized: raw.customized,
  content: raw.content,
  defaultContent: raw.default_content,
  variables: raw.variables ?? [],
  updatedAt: raw.updated_at ?? undefined,
  updatedBy: raw.updated_by_email ?? undefined
});

export const toEmailLog = (raw: EmailLogRaw): EmailLogDto => ({
  id: raw.id,
  template: raw.template,
  recipient: raw.recipient,
  fromEmail: raw.from_email,
  subject: raw.subject,
  // An unknown status must never read as delivered
  status: STATUSES.has(raw.status) ? (raw.status as EmailStatus) : EmailStatus.FAILED,
  detail: raw.error,
  isTest: raw.is_test,
  isResend: !!raw.resent_from,
  resendable: raw.resendable,
  createdAt: raw.created_at
});

export const toEmailSettings = (raw: EmailSettingsRaw): EmailSettingsDto => ({
  fromName: raw.from_name,
  fromEmail: raw.from_email,
  defaultFromName: raw.default_from_name,
  defaultFromEmail: raw.default_from_email,
  delivers: raw.provider === REAL_PROVIDER,
  brokerLinked: raw.broker_linked,
  updatedAt: raw.updated_at ?? undefined,
  updatedBy: raw.updated_by_email ?? undefined
});
