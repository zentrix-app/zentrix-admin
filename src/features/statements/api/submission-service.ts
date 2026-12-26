import { enumLookup } from '@/lib/enum-lookup';
import { ApiError, type Page } from '@/lib/services/base.service';
import { fetchAll } from '@/lib/services/fetch-all';
import { financeBrokerApi } from '@/lib/services/finance.service';
import type { SubmissionRaw } from '@/lib/services/finance.types';
import { SubmissionStatus, type StatementSubmission, type UploadReportResult } from '../types';

const NOT_FOUND = 404;
const PAGE_SIZE = 100;

const STATUSES = enumLookup(SubmissionStatus);

const toSubmission = (raw: SubmissionRaw, tenantId: string): StatementSubmission => ({
  id: raw.id,
  tenantId,
  date: raw.statement_date.slice(0, 10),
  fileName: raw.file_name,
  tradeCount: raw.trade_count,
  clawbackCount: raw.clawback_count,
  rebateUsd: raw.rebate_total_usd,
  clawbackUsd: raw.clawback_total_usd,
  // An unknown state offers no approval
  status: STATUSES.get(raw.status) ?? SubmissionStatus.REJECTED,
  rejectReason: raw.reject_reason,
  submittedBy: raw.submitted_by_email ?? '',
  createdAt: raw.created_at
});

// A tenant whose broker connection does not exist yet has no submissions
async function pageOf(broker: string, page: number): Promise<Page<SubmissionRaw>> {
  try {
    return await financeBrokerApi.submissions(broker, page, PAGE_SIZE);
  } catch (err) {
    if (err instanceof ApiError && err.statusCode === NOT_FOUND) {
      return { items: [], page: 1, pageSize: PAGE_SIZE, total: 0, totalPages: 1 };
    }
    throw err;
  }
}

export const submissionService = {
  async list(brokerCode: string, tenantId: string): Promise<StatementSubmission[]> {
    const { items } = await fetchAll(
      (page) => pageOf(brokerCode, page),
      (s) => s.id
    );
    return items.map((raw) => toSubmission(raw, tenantId));
  },

  submit: (brokerCode: string, fileName: string, statement: string) =>
    financeBrokerApi.submit(brokerCode, fileName, statement),

  approve: (id: string): Promise<UploadReportResult> => financeBrokerApi.approveSubmission(id),

  reject: (id: string, reason: string) => financeBrokerApi.rejectSubmission(id, reason)
};
