import { describe, expect, it } from 'bun:test';
import { dataChanges, ssoChanges, toTenantConnection } from '@/features/tenants/api/connection';
import {
  changedFields,
  DATA_FIELDS,
  dataFormValues,
  rebaseData,
  rebaseSso,
  SSO_FIELDS,
  ssoFormValues
} from '@/features/tenants/api/edit-baseline';

const opened = toTenantConnection({
  sso: { issuer: 'https://id.test', client_id: 'old', has_secret: true },
  webhook: { url_path: '/x', has_secret: true },
  statement: { url: 'https://api.test/st', has_token: true },
  enabled: true,
  updated_at: null
});

describe('tenant edit baseline', () => {
  it('reports only the fields of its own form', () => {
    const server = { ...opened, clientId: 'theirs', enabled: false, hasWebhookSecret: false };
    expect(changedFields(opened, server, SSO_FIELDS)).toEqual(['clientId']);
    expect(changedFields(opened, server, DATA_FIELDS)).toEqual(['enabled']);
    expect(changedFields(opened, { ...opened }, SSO_FIELDS)).toEqual([]);
  });

  it('does not send a field the admin left alone after another admin changed it', () => {
    const server = { ...opened, clientId: 'theirs' };
    const form = { ...ssoFormValues(opened), clientSecret: 'mine' };
    const rebased = rebaseSso(form, opened, server);
    expect(ssoChanges(server, rebased)).toEqual({ sso_client_secret: 'mine' });
    const off = { ...opened, enabled: false };
    const data = { ...dataFormValues(opened), statementToken: 't' };
    expect(dataChanges(off, rebaseData(data, opened, off))).toEqual({ statement_token: 't' });
  });

  it('keeps the edited field over the new server value', () => {
    const server = { ...opened, clientId: 'theirs' };
    const form = { ...ssoFormValues(opened), clientId: 'mine' };
    expect(ssoChanges(server, rebaseSso(form, opened, server))).toEqual({ sso_client_id: 'mine' });
  });

  it('drops a typed credential when the server it was meant for changed', () => {
    const sso = { ...ssoFormValues(opened), clientSecret: 's' };
    const moved = { ...opened, issuer: 'https://new.test', statementUrl: 'https://new.test/st' };
    expect(rebaseSso(sso, opened, moved)).toEqual(ssoFormValues(moved));
    const data = { ...dataFormValues(opened), statementToken: 't' };
    expect(rebaseData(data, opened, moved).statementToken).toBe('');
  });
});
