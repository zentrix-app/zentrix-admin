import { enumLookup } from '@/lib/enum-lookup';
import type { AdminBrokerTreeRaw } from '@/lib/services/admin.types';

// Why a position reported by the broker is not in the tree yet; it is tried again on every sync
export enum TreeProblem {
  PARENT_UNKNOWN = 'parent_unknown',
  PARENT_NOT_F1 = 'parent_not_f1',
  PARENT_NOT_F0 = 'parent_not_f0',
  NO_F0 = 'no_f0',
  ANOTHER_F0 = 'another_f0'
}

export interface TreeProblemDto {
  clientId: string;
  name?: string;
  tier?: string;
  parentClientId?: string;
  reason: string;
  reportedAt?: string;
}

export interface BrokerTreeDto {
  // Absent: this broker does not send the tree yet
  lastReportedAt?: string;
  // Clients the broker gave a tier; those not in the tree still wait
  clientsTotal: number;
  inTree: number;
  // Part of inTree
  notSignedIn: number;
  // Newest first, at most BROKER_TREE_PROBLEM_LIMIT
  problems: TreeProblemDto[];
}

export const BROKER_TREE_PROBLEM_LIMIT = 100;

const PROBLEM_REASON: Record<TreeProblem, (parent: string) => string> = {
  [TreeProblem.PARENT_UNKNOWN]: (parent) =>
    `${parent} chưa có trong dữ liệu sàn gửi. Khi sàn báo người đó, khách này tự vào cây.`,
  [TreeProblem.PARENT_NOT_F1]: (parent) =>
    `${parent} không phải F1. Cấp trên của F2 phải là một F1 của sàn.`,
  [TreeProblem.PARENT_NOT_F0]: (parent) =>
    `${parent} không phải F0 của sàn. F1 phải nằm ngay dưới F0.`,
  [TreeProblem.NO_F0]: () => 'Sàn chưa báo ai là F0 nên chưa xếp được khách này.',
  [TreeProblem.ANOTHER_F0]: () => 'Sàn báo hai F0 cùng lúc. F0 hiện tại được giữ nguyên.'
};

const PROBLEMS = enumLookup(TreeProblem);

export function treeProblemReason(code?: string | null, parentClientId?: string | null): string {
  if (!code) return 'Đang chờ xếp vào cây.';
  const problem = PROBLEMS.get(code);
  if (!problem) return `Chưa xếp được vào cây (${code}).`;
  return PROBLEM_REASON[problem](parentClientId ? `Cấp trên ${parentClientId}` : 'Cấp trên');
}

export const toBrokerTree = (raw: AdminBrokerTreeRaw): BrokerTreeDto => ({
  lastReportedAt: raw.last_reported_at ?? undefined,
  clientsTotal: raw.clients_total ?? 0,
  inTree: raw.in_tree ?? 0,
  notSignedIn: raw.not_signed_in ?? 0,
  problems: (raw.problems ?? []).map((p) => ({
    clientId: p.client_id,
    // The backend repeats the client id when the broker sent no name
    name: p.name && p.name !== p.client_id ? p.name : undefined,
    tier: p.tier ?? undefined,
    parentClientId: p.parent_client_id ?? undefined,
    reason: treeProblemReason(p.problem, p.parent_client_id),
    reportedAt: p.reported_at ?? undefined
  }))
});
