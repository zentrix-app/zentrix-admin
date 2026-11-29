import { MOCK_STATEMENTS } from './mock';
import { UPLOAD_ENDPOINT } from '../constants';
import type { StatementRow, UploadReportPayload, UploadReportResult } from '../types';

interface GatewayEnvelope<T> {
  success?: boolean;
  message?: string;
  data?: T;
  error?: { message?: string } | string;
}

const errorMessage = (body: GatewayEnvelope<unknown> | null, status: number) =>
  body?.message ??
  (typeof body?.error === 'string' ? body.error : body?.error?.message) ??
  `Tải sao kê thất bại (HTTP ${status})`;

export const statementService = {
  // No list endpoint in broker-svc yet; resolves design sample data
  async list(): Promise<StatementRow[]> {
    return MOCK_STATEMENTS;
  },

  // Real upload: broker-svc POST /brokers/reports/csv via the admin gateway
  async uploadReport({ tenantId, file }: UploadReportPayload): Promise<UploadReportResult> {
    const body = new FormData();
    body.append('tenant_id', tenantId);
    body.append('file', file);
    const res = await fetch(UPLOAD_ENDPOINT, { method: 'POST', body });
    const json = (await res.json().catch(() => null)) as GatewayEnvelope<UploadReportResult> | null;
    if (!res.ok || json?.success === false || !json?.data)
      throw new Error(errorMessage(json, res.status));
    return json.data;
  }
};
