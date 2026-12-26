import type { ZTone } from '@/components/zentrix/primitives';
import { ADMIN_ROUTES } from '@/config/admin-nav-config';
import { enumLookup } from '@/lib/enum-lookup';
import { IngestSource, IngestStatus } from './api/types';

export const PAGE_EYEBROW = 'Dòng sàn gửi mà hệ thống không nhận, chưa tính hoa hồng';
export const SOURCE_PARAM = 'source';
export const DATE_PARAM = 'date';

export const INGEST_SOURCE_LABEL: Record<IngestSource, string> = {
  [IngestSource.STATEMENT]: 'Sao kê',
  [IngestSource.WEBHOOK]: 'Webhook',
  [IngestSource.WALLET]: 'Tính hoa hồng'
};

export const INGEST_STATUS_META: Record<IngestStatus, { label: string; tone: ZTone }> = {
  [IngestStatus.OPEN]: { label: 'Cần xử lý', tone: 'warn' },
  [IngestStatus.RESOLVED]: { label: 'Đã nhận', tone: 'up' },
  [IngestStatus.IGNORED]: { label: 'Đã bỏ qua', tone: 'neu' }
};

const SOURCES = enumLookup(IngestSource);
export const parseSource = (text = ''): IngestSource | undefined => SOURCES.get(text);

// Refused lines of one statement day
export const statementFailuresHref = (date: string): string =>
  `${ADMIN_ROUTES.ingestFailures}?${new URLSearchParams({
    [SOURCE_PARAM]: IngestSource.STATEMENT,
    [DATE_PARAM]: date
  })}`;
