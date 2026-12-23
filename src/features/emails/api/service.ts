import type { Page } from '@/lib/services/base.service';
import { emailApi } from '@/lib/services/email.service';
import type { EmailSettingsBody } from '@/lib/services/email.types';
import { toEmailLog, toEmailSettings, toEmailTemplate } from './mapper';
import type {
  EmailContent,
  EmailLogDto,
  EmailLogFilters,
  EmailSettingsDto,
  EmailTemplateDto
} from './types';

export const emailService = {
  async templates(): Promise<EmailTemplateDto[]> {
    return ((await emailApi.templates()) ?? []).map(toEmailTemplate);
  },

  saveContent: ({ key, content }: { key: string; content: EmailContent }) =>
    emailApi.saveContent(key, content),

  resetContent: (key: string) => emailApi.resetContent(key),

  setEnabled: ({ key, enabled }: { key: string; enabled: boolean }) =>
    emailApi.setEnabled(key, enabled),

  preview: (key: string, content: EmailContent, signal?: AbortSignal) =>
    emailApi.preview(key, content, signal),

  sendTest: (input: { key: string; recipient: string; content: EmailContent }) =>
    emailApi.sendTest(input.key, input.recipient, input.content),

  async logs(
    { template, status, search }: EmailLogFilters,
    page: number,
    pageSize: number
  ): Promise<Page<EmailLogDto>> {
    const q = search?.trim() || undefined;
    const result = await emailApi.logs({ template, status, q, page, page_size: pageSize });
    return { ...result, items: result.items.map(toEmailLog) };
  },

  resend: (id: string) => emailApi.resend(id),

  async settings(): Promise<EmailSettingsDto> {
    return toEmailSettings(await emailApi.settings());
  },

  saveSettings: (body: EmailSettingsBody) => emailApi.saveSettings(body)
};
