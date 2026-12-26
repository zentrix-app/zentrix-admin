import { BaseService, type Page } from './base.service';
import type {
  EmailContent,
  EmailLogParams,
  EmailLogRaw,
  EmailPreviewRaw,
  EmailSettingsBody,
  EmailSettingsRaw,
  EmailTemplateRaw
} from './email.types';

const seg = encodeURIComponent;

// Email text, sender and history: /api/v1/admin/emails/* (super admins only)
export class EmailApiService extends BaseService {
  constructor() {
    super('/api/admin/emails');
  }

  templates(): Promise<EmailTemplateRaw[] | null> {
    return this.get('/templates');
  }

  saveContent(key: string, content: EmailContent): Promise<unknown> {
    return this.put(`/templates/${seg(key)}/content`, content);
  }

  resetContent(key: string): Promise<unknown> {
    return this.delete(`/templates/${seg(key)}/content`);
  }

  setEnabled(key: string, enabled: boolean): Promise<unknown> {
    return this.put(`/templates/${seg(key)}/enabled`, { enabled });
  }

  preview(key: string, content: EmailContent, signal?: AbortSignal): Promise<EmailPreviewRaw> {
    return this.post(`/templates/${seg(key)}/preview`, content, { signal });
  }

  sendTest(key: string, recipient: string, content: EmailContent): Promise<unknown> {
    return this.post(`/templates/${seg(key)}/test`, { recipient, content });
  }

  logs(params: EmailLogParams): Promise<Page<EmailLogRaw>> {
    return this.getPage('/logs', { ...params });
  }

  resend(id: string): Promise<unknown> {
    return this.post(`/logs/${seg(id)}/resend`);
  }

  settings(): Promise<EmailSettingsRaw> {
    return this.get('/settings');
  }

  saveSettings(body: EmailSettingsBody): Promise<unknown> {
    return this.put('/settings', body);
  }
}

export const emailApi = new EmailApiService();
