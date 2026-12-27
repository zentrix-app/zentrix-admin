'use client';

import { ADMIN_ROUTES, NavCountKey, routeCapability } from '@/config/admin-nav-config';
import { useNavCounts, type NavCount } from '@/features/navigation/use-nav-counts';
import { useCurrentAdmin } from '@/features/team/hooks/use-current-admin';
import { useTenantNames } from '@/features/team/hooks/use-tenant-names';
import type { TenantDto } from '@/features/tenants/api/types';
import { hasFailed } from '@/lib/query-group';
import { useNotices } from './api/queries';
import { NoticeLevel, type NoticeDto } from './api/types';

const FAILED_TEXT = 'Không đọc được số việc cần xử lý';
const LOADING_TEXT = 'Đang đếm việc cần xử lý';
const NONE_TEXT = 'Không có việc cần xử lý';

export interface AttentionTask {
  key: NavCountKey;
  label: string;
  href: string;
  // Null when the count could not be read
  count: number | null;
}

const TASKS: Omit<AttentionTask, 'count'>[] = [
  { key: NavCountKey.WITHDRAWALS, label: 'lệnh rút chờ xử lý', href: ADMIN_ROUTES.withdrawals },
  { key: NavCountKey.KYC, label: 'hồ sơ chờ xác minh', href: ADMIN_ROUTES.kyc },
  { key: NavCountKey.SUPPORT, label: 'yêu cầu hỗ trợ chờ trả lời', href: ADMIN_ROUTES.support },
  { key: NavCountKey.STATEMENTS, label: 'sao kê lỗi trong 7 ngày', href: ADMIN_ROUTES.statements },
  {
    key: NavCountKey.INGEST_FAILURES,
    label: 'dòng dữ liệu bị từ chối',
    href: ADMIN_ROUTES.ingestFailures
  }
];

const NO_NOTICES: NoticeDto[] = [];
const pathOf = (href: string) => href.split(/[?#]/)[0];

// Work and warnings are counted apart: a warning often describes work already in the first number
export function attentionSummary(counts: NavCount[], notices: NavCount): string {
  const work = counts.reduce<number>((n, count) => n + (count ?? 0), 0);
  const parts = [work && `${work} việc cần xử lý`, notices && `${notices} cảnh báo`];
  const text = parts.filter(Boolean).join(' · ');
  if (text) return text;
  const sources = [...counts, notices];
  if (sources.includes(null)) return FAILED_TEXT;
  return sources.includes(undefined) ? LOADING_TEXT : NONE_TEXT;
}

interface AttentionOptions {
  // Every tenant when absent
  tenant?: TenantDto;
  // Key of a notice to leave out
  omit?: string;
}

// Waiting work and live warnings, of every tenant or of one
export function useAttention({ tenant, omit }: AttentionOptions = {}) {
  const counts = useNavCounts(tenant?.id);
  const query = useNotices();
  const { can } = useCurrentAdmin();
  const tenantNames = useTenantNames();
  const failed = hasFailed(query);
  const all = query.data ?? NO_NOTICES;
  const notices = all.filter((n) => n.key !== omit && (!tenant || n.tenantCode === tenant.code));
  const tasks = TASKS.flatMap((task): AttentionTask[] => {
    const count = counts[task.key];
    return count || count === null ? [{ ...task, count }] : [];
  });
  return {
    tasks,
    notices,
    query,
    failed,
    summary: attentionSummary(
      TASKS.map((task) => counts[task.key]),
      failed ? null : query.data && notices.length
    ),
    waiting: notices.length > 0 || tasks.some((task) => task.count),
    critical: notices.some((n) => n.level === NoticeLevel.CRITICAL),
    tenantName: (code: string) => tenantNames.get(code) ?? code,
    // Pages this admin may not open are shown as plain text
    canOpen: (href: string) => {
      const needed = routeCapability(pathOf(href));
      return !needed || can(needed);
    }
  };
}
