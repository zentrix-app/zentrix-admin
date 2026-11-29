// Sample values for the onboarding flow; nothing here is persisted
import { TENANT_DOMAIN_SUFFIX } from '../../constants';
import { OpenMode, SsoProtocol, StatementSource, type WizardDraft } from './wizard-schemas';

export const FALLBACK_CODE = 'sanmoi';
export const FALLBACK_NAME = 'Sàn mới';
export const WIZARD_MARK_TONE = 3;
export const SAMPLE_TEST_DELAY_MS = 900;
export const SAMPLE_STATEMENT_DAY = '07/11';

export const redirectUri = (code: string) =>
  `https://${code}.${TENANT_DOMAIN_SUFFIX}/auth/callback`;
export const webhookEndpoint = (code: string) =>
  `https://api.${TENANT_DOMAIN_SUFFIX}/hooks/${code}/trades`;

export interface ReportedPartner {
  id: string;
  partnerCode?: string;
  email?: string;
  reportedAt: string;
}

export const REPORTED_PARTNERS: ReportedPartner[] = [
  { id: 'sanc-a91f', partnerCode: 'P-4410', email: 'mai.pham@…', reportedAt: '03/11/2026' },
  { id: 'sanc-77d2', partnerCode: 'P-4502', reportedAt: '05/11/2026' },
  { id: 'sanc-0c3e', reportedAt: '06/11/2026' }
];

export const PULL_TIME_OPTIONS = [
  { value: '09:00', label: '09:00 giờ VN (02:00 UTC)' },
  { value: '12:00', label: '12:00 giờ VN (05:00 UTC)' }
];

export const STATEMENT_FORMAT_OPTIONS = [
  { value: 'v1-json', label: 'Sao kê v1.0 (JSON)' },
  { value: 'v1-csv', label: 'Sao kê v1.0 (CSV)' }
];

export const EMPTY_DRAFT: WizardDraft = {
  info: { name: '', code: '', techEmail: '' },
  sso: {
    protocol: SsoProtocol.OIDC,
    issuerUrl: '',
    clientId: '',
    clientSecret: '',
    customerClaim: 'sub'
  },
  ssoTested: false,
  tradeData: {
    source: StatementSource.API,
    pullTime: PULL_TIME_OPTIONS[0].value,
    format: STATEMENT_FORMAT_OPTIONS[0].value
  },
  statementTested: false,
  f0: { partnerId: REPORTED_PARTNERS[0].id, referralCode: '', sendInvite: true },
  open: { mode: OpenMode.NOW, scheduledAt: '', showOnPicker: true, inviteF0: true }
};
