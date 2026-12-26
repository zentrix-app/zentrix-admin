import { enumLookup } from '@/lib/enum-lookup';
import type { Page } from '@/lib/services/base.service';
import { financeBrokerApi, financeReadApi, financeWalletApi } from '@/lib/services/finance.service';
import type { IngestFailureRaw } from '@/lib/services/finance.types';
import { IngestSource, IngestStatus, type IngestFailureDto, type IngestFilters } from './types';

const SOURCES = enumLookup(IngestSource);
const STATUSES = enumLookup(IngestStatus);

const toIngestFailure = (raw: IngestFailureRaw): IngestFailureDto => ({
  id: raw.id,
  tenantId: raw.tenant_id,
  tenantCode: raw.tenant_code,
  source: SOURCES.get(raw.source) ?? IngestSource.STATEMENT,
  kind: raw.kind,
  ref: raw.ref,
  statementDate: raw.statement_date ?? undefined,
  reason: raw.reason,
  // An unknown state offers no action
  status: STATUSES.get(raw.status) ?? IngestStatus.RESOLVED,
  attempts: raw.attempts,
  createdAt: raw.created_at,
  resolvedNote: raw.resolved_note
});

// Each service re-runs only what it refused itself
const RETRY: Record<IngestSource, (id: string) => Promise<unknown>> = {
  [IngestSource.STATEMENT]: (id) => financeBrokerApi.retryIngest(id),
  [IngestSource.WEBHOOK]: (id) => financeBrokerApi.retryIngest(id),
  [IngestSource.WALLET]: (id) => financeWalletApi.retryIngest(id)
};

export const ingestService = {
  async list(
    filters: IngestFilters,
    tenantId: string | undefined,
    page: number,
    pageSize: number
  ): Promise<Page<IngestFailureDto>> {
    const result = await financeReadApi.ingestFailures({
      ...filters,
      tenant_id: tenantId,
      page,
      page_size: pageSize
    });
    return { ...result, items: result.items.map(toIngestFailure) };
  },

  retry: ({ id, source }: Pick<IngestFailureDto, 'id' | 'source'>) => RETRY[source](id),

  ignore: (id: string, reason: string) => financeWalletApi.ignoreIngest(id, reason)
};
