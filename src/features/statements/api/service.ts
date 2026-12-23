import { adminService, ADMIN_MAX_PAGE_SIZE } from '@/lib/services/admin.service';
import { ApiError, fetchWithRefresh } from '@/lib/services/base.service';
import { fetchAll, type FetchedAll } from '@/lib/services/fetch-all';
import { toStatementRow } from './mapper';
import { UPLOAD_ENDPOINT, pullEndpoint } from '../constants';
import type {
  PullStatementPayload,
  PullStatementResult,
  StatementRow,
  UploadReportPayload,
  UploadReportResult
} from '../types';

interface GatewayEnvelope<T> {
  success?: boolean;
  message?: string;
  data?: T;
  error?: { message?: string } | string;
}

const errorMessage = (body: GatewayEnvelope<unknown> | null, status: number, fallback: string) =>
  body?.message ??
  (typeof body?.error === 'string' ? body.error : body?.error?.message) ??
  `${fallback} (HTTP ${status})`;

// Unwraps the gateway envelope; throws the backend message on failure
async function readResult<T>(res: Response, fallback: string): Promise<T> {
  const json = (await res.json().catch(() => null)) as GatewayEnvelope<T> | null;
  if (!res.ok || json?.success === false || !json?.data)
    throw new ApiError({
      message: errorMessage(json, res.status, fallback),
      statusCode: res.status
    });
  return json.data;
}

export const statementService = {
  // Every tenant's statements, newest day first, one receipt per tenant and day
  async list(): Promise<FetchedAll<StatementRow>> {
    const { items, total } = await fetchAll(
      (page) => adminService.statements({ latest: true, page, page_size: ADMIN_MAX_PAGE_SIZE }),
      (s) => s.id
    );
    return { items: items.map(toStatementRow), total };
  },

  // Real upload: broker-svc POST /brokers/reports/csv via the admin gateway
  async uploadReport({ tenantId, file }: UploadReportPayload): Promise<UploadReportResult> {
    const body = new FormData();
    body.append('tenant_id', tenantId);
    body.append('file', file);
    const res = await fetchWithRefresh(UPLOAD_ENDPOINT, { method: 'POST', body });
    return readResult(res, 'Tải sao kê thất bại');
  },

  // Real re-pull: broker-svc POST /brokers/{broker}/statements/pull via the admin gateway
  async pullStatement({ brokerCode, date }: PullStatementPayload): Promise<PullStatementResult> {
    const res = await fetchWithRefresh(pullEndpoint(brokerCode, date), { method: 'POST' });
    return readResult(res, 'Kéo lại sao kê thất bại');
  }
};
