import type {
  TenantConnectionRaw,
  TenantSsoBody,
  UpdateConnectionBody
} from '@/lib/services/tenant-admin.service';

export interface TenantConnectionDto {
  issuer: string;
  clientId: string;
  hasSsoSecret: boolean;
  // Callbacks the broker registers for Zentrix
  redirectUris: string[];
  // Active tenants on the same callback, which blocks activation; only a super admin gets them
  sharedWith: string[];
  webhookPath: string;
  hasWebhookSecret: boolean;
  statementUrl: string;
  hasStatementToken: boolean;
  enabled: boolean;
  updatedAt?: string;
}

// Secrets are write-only: blank means "keep the stored one"
export interface SsoFormValues {
  issuer: string;
  clientId: string;
  clientSecret: string;
}

export interface SsoEditValues extends SsoFormValues {
  // The broker issues no secret for the new issuer
  noSecret: boolean;
}

export interface DataFormValues {
  // Blank keeps the stored URL, which is shown without its query string and must never be sent back
  statementUrl: string;
  removeUrl: boolean;
  statementToken: string;
  noToken: boolean;
  enabled: boolean;
}

export const toTenantConnection = (raw: TenantConnectionRaw): TenantConnectionDto => ({
  issuer: raw.sso.issuer ?? '',
  clientId: raw.sso.client_id ?? '',
  hasSsoSecret: raw.sso.has_secret,
  redirectUris: raw.sso.redirect_uris ?? [],
  sharedWith: raw.sso.redirect_shared_with ?? [],
  webhookPath: raw.webhook.url_path,
  hasWebhookSecret: raw.webhook.has_secret,
  statementUrl: raw.statement.url ?? '',
  hasStatementToken: raw.statement.has_token,
  enabled: raw.enabled,
  updatedAt: raw.updated_at ?? undefined
});

// Activation needs issuer and client id; a public PKCE client has no secret
export const isSsoComplete = (c?: TenantConnectionDto): boolean => !!c?.issuer && !!c.clientId;

const issuerChanged = (current: TenantConnectionDto, form: SsoFormValues): boolean =>
  form.issuer.trim() !== current.issuer;

// A stored secret is never carried over to another issuer; the backend wants it again
export const secretRequired = (current: TenantConnectionDto, form: SsoFormValues): boolean =>
  current.hasSsoSecret && !!form.issuer.trim() && issuerChanged(current, form);

// Only changed fields; secrets are trimmed because the backend reads a blank one as "remove"
export function ssoChanges(current: TenantConnectionDto, form: SsoEditValues): TenantSsoBody {
  const clientId = form.clientId.trim();
  const newIssuer = issuerChanged(current, form);
  const secret = newIssuer && form.noSecret ? '' : form.clientSecret.trim();
  return {
    ...(newIssuer && { sso_issuer: form.issuer.trim() }),
    ...(clientId !== current.clientId && { sso_client_id: clientId }),
    ...((secret || newIssuer) && { sso_client_secret: secret })
  };
}

export const originOf = (url: string): string => (URL.canParse(url) ? new URL(url).origin : url);

// Undefined while the stored URL stays
function newStatementUrl(current: TenantConnectionDto, form: DataFormValues): string | undefined {
  if (form.removeUrl) return current.statementUrl ? '' : undefined;
  const url = form.statementUrl.trim();
  return url && url !== current.statementUrl ? url : undefined;
}

function hostChanged(current: TenantConnectionDto, form: DataFormValues): boolean {
  const url = newStatementUrl(current, form);
  return url !== undefined && originOf(url) !== originOf(current.statementUrl);
}

// A stored token is never sent to another host; the backend wants it again
export const tokenRequired = (current: TenantConnectionDto, form: DataFormValues): boolean =>
  current.hasStatementToken && !form.removeUrl && hostChanged(current, form);

export function dataChanges(
  current: TenantConnectionDto,
  form: DataFormValues
): UpdateConnectionBody {
  const url = newStatementUrl(current, form);
  const newHost = hostChanged(current, form);
  const token = newHost && (form.noToken || form.removeUrl) ? '' : form.statementToken.trim();
  return {
    ...(url !== undefined && { statement_url: url }),
    ...((token || newHost) && { statement_token: token }),
    ...(form.enabled !== current.enabled && { enabled: form.enabled })
  };
}

export const hasChanges = (body: object): boolean => Object.keys(body).length > 0;

// Parts broker-svc needs before data flows from the broker
export enum ConnectionPart {
  WEBHOOK_SECRET = 'WEBHOOK_SECRET',
  STATEMENT_URL = 'STATEMENT_URL',
  STATEMENT_TOKEN = 'STATEMENT_TOKEN'
}

// What stays unset once `form` is saved; a saved row replaces the server env config as a whole
export function missingParts(
  connection: TenantConnectionDto,
  form?: DataFormValues
): ConnectionPart[] {
  const changes = form && dataChanges(connection, form);
  const url = changes?.statement_url ?? connection.statementUrl;
  const hasToken =
    changes?.statement_token === undefined
      ? connection.hasStatementToken
      : changes.statement_token !== '';
  return [
    ...(connection.hasWebhookSecret ? [] : [ConnectionPart.WEBHOOK_SECRET]),
    ...(url ? [] : [ConnectionPart.STATEMENT_URL]),
    ...(hasToken ? [] : [ConnectionPart.STATEMENT_TOKEN])
  ];
}

// Outcome of testing the saved SSO settings against the broker
export enum SsoCheckResult {
  OK = 'OK',
  UNREACHABLE = 'UNREACHABLE',
  BAD_DISCOVERY = 'BAD_DISCOVERY',
  CLIENT_REJECTED = 'CLIENT_REJECTED',
  CLIENT_UNVERIFIED = 'CLIENT_UNVERIFIED'
}

const SSO_CHECK_RESULTS = new Set<string>(Object.values(SsoCheckResult));

// An outcome this admin does not know yet never reads as a success
export const ssoCheckResultOf = (result: string): SsoCheckResult =>
  SSO_CHECK_RESULTS.has(result) ? (result as SsoCheckResult) : SsoCheckResult.CLIENT_UNVERIFIED;
