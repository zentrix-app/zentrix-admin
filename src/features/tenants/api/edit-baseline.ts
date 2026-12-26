import {
  originOf,
  type DataFormValues,
  type SsoEditValues,
  type TenantConnectionDto
} from './connection';

export const SSO_FIELDS = ['issuer', 'clientId', 'hasSsoSecret'] as const;
export const DATA_FIELDS = ['statementUrl', 'hasStatementToken', 'enabled'] as const;

// Fields another admin changed since the form was opened
export const changedFields = <T extends object, K extends keyof T>(
  opened: T,
  server: T,
  fields: readonly K[]
): K[] => fields.filter((field) => opened[field] !== server[field]);

export const ssoFormValues = (c: TenantConnectionDto): SsoEditValues => ({
  issuer: c.issuer,
  clientId: c.clientId,
  clientSecret: '',
  noSecret: false
});

export const dataFormValues = (c: TenantConnectionDto): DataFormValues => ({
  statementUrl: '',
  removeUrl: false,
  statementToken: '',
  noToken: false,
  enabled: c.enabled
});

// Keeps what the admin edited and takes the server value everywhere else
export function rebaseSso(
  form: SsoEditValues,
  opened: TenantConnectionDto,
  server: TenantConnectionDto
): SsoEditValues {
  // A secret typed for one issuer must not go to another
  const sameIssuer = opened.issuer === server.issuer;
  return {
    issuer: form.issuer.trim() === opened.issuer ? server.issuer : form.issuer,
    clientId: form.clientId.trim() === opened.clientId ? server.clientId : form.clientId,
    clientSecret: sameIssuer ? form.clientSecret : '',
    noSecret: sameIssuer && form.noSecret
  };
}

export function rebaseData(
  form: DataFormValues,
  opened: TenantConnectionDto,
  server: TenantConnectionDto
): DataFormValues {
  // A token typed for one host must not go to another
  const sameHost = originOf(opened.statementUrl) === originOf(server.statementUrl);
  return {
    ...form,
    statementToken: sameHost ? form.statementToken : '',
    noToken: sameHost && form.noToken,
    enabled: form.enabled === opened.enabled ? server.enabled : form.enabled
  };
}
