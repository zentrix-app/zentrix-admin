import { financeReadApi } from '@/lib/services/finance.service';
import type { NoticeRaw } from '@/lib/services/finance.types';
import { NoticeLevel, type NoticeDto } from './types';

// One leading slash only: "//host" would leave this site
const INTERNAL_PATH_RE = /^\/(?![/\\])/;

export const toNotice = (raw: NoticeRaw): NoticeDto => ({
  key: raw.key,
  level: raw.level === NoticeLevel.CRITICAL ? NoticeLevel.CRITICAL : NoticeLevel.WARN,
  tenantCode: raw.tenant_code ?? undefined,
  title: raw.title,
  detail: raw.detail,
  href: INTERNAL_PATH_RE.test(raw.href) ? raw.href : undefined
});

export const noticeService = {
  // The backend puts critical ones first
  async list(): Promise<NoticeDto[]> {
    return ((await financeReadApi.notices()) ?? []).map(toNotice);
  }
};
