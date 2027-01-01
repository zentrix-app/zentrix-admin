import { BaseService, type Page } from './base.service';
import type {
  AddBrokerWalletBody,
  BrokerWalletRaw,
  CreateSettlementBody,
  DepositRaw,
  IngestFailureRaw,
  NoticeRaw,
  ReceivableRaw,
  ReconciliationRaw,
  SettlementAutomationRaw,
  SettlementPaymentBody,
  SettlementRaw,
  SolvencyRaw,
  SubmissionRaw
} from './finance.types';

const seg = encodeURIComponent;

export interface SettlementParams {
  tenant_id?: string;
  status?: string;
  page: number;
  page_size: number;
}

interface IngestFailureParams extends SettlementParams {
  source?: string;
  // Statement business day, YYYY-MM-DD
  date?: string;
}

// Read side: GET /api/v1/admin/*
class FinanceReadService extends BaseService {
  constructor() {
    super('/api/admin');
  }

  settlements(params: SettlementParams): Promise<Page<SettlementRaw>> {
    return this.getPage('/settlements', { ...params });
  }

  receivables(): Promise<ReceivableRaw[] | null> {
    return this.get('/receivables');
  }

  settlementAutomation(): Promise<SettlementAutomationRaw> {
    return this.get('/settlement-automation');
  }

  deposits(params: SettlementParams): Promise<Page<DepositRaw>> {
    return this.getPage('/deposits', { ...params });
  }

  solvency(): Promise<SolvencyRaw> {
    return this.get('/solvency');
  }

  reconciliation(date: string, tenantId?: string): Promise<ReconciliationRaw[] | null> {
    return this.get('/reconciliation', { date, tenant_id: tenantId });
  }

  ingestFailures(params: IngestFailureParams): Promise<Page<IngestFailureRaw>> {
    return this.getPage('/ingest-failures', { ...params });
  }

  notices(): Promise<NoticeRaw[] | null> {
    return this.get('/notices');
  }
}

// Money writes: /api/v1/wallet/*
class FinanceWalletService extends BaseService {
  constructor() {
    super('/api/wallet');
  }

  createSettlement(body: CreateSettlementBody): Promise<SettlementRaw> {
    return this.post('/settlements', body);
  }

  recordPayment(id: string, body: SettlementPaymentBody): Promise<SettlementRaw> {
    return this.post(`/settlements/${seg(id)}/payments`, body);
  }

  voidPayment(id: string, paymentId: string): Promise<SettlementRaw> {
    return this.delete(`/settlements/${seg(id)}/payments/${seg(paymentId)}`);
  }

  // The reason releases a settlement although some statements differ from the recorded trades
  releaseSettlement(id: string, overrideReason?: string): Promise<SettlementRaw> {
    return this.post(
      `/settlements/${seg(id)}/release`,
      overrideReason && { override_reason: overrideReason }
    );
  }

  deleteSettlement(id: string): Promise<unknown> {
    return this.delete(`/settlements/${seg(id)}`);
  }

  setSettlementMode(tenantId: string, mode: string): Promise<unknown> {
    return this.put(`/settlement-rules/${seg(tenantId)}`, { mode });
  }

  addBrokerWallet(body: AddBrokerWalletBody): Promise<BrokerWalletRaw> {
    return this.post('/broker-wallets', body);
  }

  removeBrokerWallet(id: string): Promise<unknown> {
    return this.delete(`/broker-wallets/${seg(id)}`);
  }

  ignoreDeposit(id: string, reason: string): Promise<unknown> {
    return this.post(`/deposits/${seg(id)}/ignore`, { reason });
  }

  restoreDeposit(id: string): Promise<unknown> {
    return this.post(`/deposits/${seg(id)}/restore`);
  }

  retryIngest(id: string): Promise<unknown> {
    return this.post(`/ingest-failures/${seg(id)}/retry`);
  }

  // Takes a failure of any source
  ignoreIngest(id: string, reason: string): Promise<unknown> {
    return this.post(`/ingest-failures/${seg(id)}/ignore`, { reason });
  }
}

interface SubmissionResultRaw {
  accepted: number;
  rejected: number;
  errors?: { kind: string; ref: string; reason: string }[];
}

// broker-svc writes: /api/v1/brokers/*
class FinanceBrokerService extends BaseService {
  constructor() {
    super('/api/broker');
  }

  // The UTC hour from which broker-svc pulls the previous day's statement
  statementSchedule(): Promise<{ pull_hour_utc: number }> {
    return this.get('/statements/schedule');
  }

  retryIngest(id: string): Promise<unknown> {
    return this.post(`/ingest-failures/${seg(id)}/retry`);
  }

  submissions(broker: string, page: number, pageSize: number): Promise<Page<SubmissionRaw>> {
    return this.getPage(`/${seg(broker)}/submissions`, { page, page_size: pageSize });
  }

  // The file goes out as it came: the backend checks its totals
  submit(broker: string, fileName: string, statement: string): Promise<SubmissionRaw> {
    return this.post(`/${seg(broker)}/submissions`, statement, { params: { file_name: fileName } });
  }

  approveSubmission(id: string): Promise<SubmissionResultRaw> {
    return this.post(`/submissions/${seg(id)}/approve`);
  }

  rejectSubmission(id: string, reason: string): Promise<unknown> {
    return this.post(`/submissions/${seg(id)}/reject`, { reason });
  }
}

export const financeReadApi = new FinanceReadService();
export const financeWalletApi = new FinanceWalletService();
export const financeBrokerApi = new FinanceBrokerService();
