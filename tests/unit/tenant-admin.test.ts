import { describe, expect, it } from 'bun:test';
import {
  ConnectionPart,
  dataChanges,
  isSsoComplete,
  missingParts,
  ssoChanges,
  toCreateBody,
  toTenantConnection
} from '@/features/tenants/api/connection';
import {
  dataEditSchemaFor,
  infoSchema,
  isSecureUrl,
  ssoCreateSchema,
  ssoEditSchemaFor
} from '@/features/tenants/components/wizard/wizard-schemas';

const NO_SSO = { issuer: '', clientId: '', clientSecret: '' };

const connection = toTenantConnection({
  sso: { issuer: 'https://id.test', client_id: 'zentrix', has_secret: true },
  webhook: { url_path: '/api/v1/brokers/sim/trades', has_secret: false },
  statement: { url: 'https://api.test/st', has_token: true },
  enabled: true,
  updated_at: null
});

describe('tenant create', () => {
  it('leaves SSO out when the step was skipped', () => {
    expect(toCreateBody({ name: ' Sàn C ', code: 'san-c' }, NO_SSO)).toEqual({
      code: 'san-c',
      name: 'Sàn C'
    });
  });

  it('needs issuer and client id together, the secret is optional', () => {
    expect(ssoCreateSchema.safeParse(NO_SSO).success).toBe(true);
    expect(ssoCreateSchema.safeParse({ ...NO_SSO, issuer: 'https://id.test' }).success).toBe(false);
    expect(
      ssoCreateSchema.safeParse({ issuer: 'https://id.test', clientId: 'a', clientSecret: 'b' })
        .success
    ).toBe(true);
    const publicClient = { issuer: 'https://id.test', clientId: 'a', clientSecret: ' ' };
    expect(ssoCreateSchema.safeParse(publicClient).success).toBe(true);
    expect(toCreateBody({ name: 'C', code: 'san-c' }, publicClient)).toEqual({
      code: 'san-c',
      name: 'C',
      sso_issuer: 'https://id.test',
      sso_client_id: 'a'
    });
    expect(
      ssoCreateSchema.safeParse({ ...publicClient, issuer: 'https://id.test?x=1' }).success
    ).toBe(false);
  });

  it('checks the code like the backend and keeps the "new" route free', () => {
    const ok = (code: string) => infoSchema.safeParse({ name: 'Sàn C', code }).success;
    expect([ok('san-c'), ok('1a')]).toEqual([true, true]);
    expect([ok('a'), ok('-ab'), ok('San'), ok('new'), ok('a'.repeat(51))]).toEqual(
      Array(5).fill(false)
    );
  });
});

describe('tenant connection edit', () => {
  const sso = { issuer: 'https://id.test', clientId: 'zentrix', clientSecret: '', noSecret: false };
  const data = {
    statementUrl: '',
    removeUrl: false,
    statementToken: '',
    noToken: false,
    enabled: true
  };

  it('sends only changed fields and never a blank secret', () => {
    expect(ssoChanges(connection, { ...sso, clientId: 'new' })).toEqual({ sso_client_id: 'new' });
    // The backend trims, so a space would erase the stored secret
    expect(ssoChanges(connection, { ...sso, clientSecret: '  ' })).toEqual({});
    expect(dataChanges(connection, { ...data, statementToken: ' ' })).toEqual({});
  });

  it('asks for the client secret again when the issuer changes', () => {
    const moved = { ...sso, issuer: 'https://new.test' };
    const schema = ssoEditSchemaFor(connection);
    expect(schema.safeParse(sso).success).toBe(true);
    expect(schema.safeParse(moved).success).toBe(false);
    expect(schema.safeParse({ ...moved, noSecret: true }).success).toBe(true);
    expect(ssoChanges(connection, { ...moved, clientSecret: 's' })).toEqual({
      sso_issuer: 'https://new.test',
      sso_client_secret: 's'
    });
    expect(ssoChanges(connection, { ...moved, noSecret: true })).toEqual({
      sso_issuer: 'https://new.test',
      sso_client_secret: ''
    });
  });

  it('never sends the displayed statement URL back', () => {
    const same = { ...data, statementUrl: 'https://api.test/st' };
    expect(dataChanges(connection, same)).toEqual({});
    expect(dataChanges(connection, { ...same, enabled: false })).toEqual({ enabled: false });
  });

  it('asks for the token again only when the statement host changes', () => {
    const schema = dataEditSchemaFor(connection);
    const samePlace = { ...data, statementUrl: 'https://api.test/v2?key=1' };
    expect(schema.safeParse(samePlace).success).toBe(true);
    expect(dataChanges(connection, samePlace)).toEqual({
      statement_url: 'https://api.test/v2?key=1'
    });
    const moved = { ...data, statementUrl: 'https://other.test/st' };
    expect(schema.safeParse(moved).success).toBe(false);
    expect(schema.safeParse({ ...moved, noToken: true }).success).toBe(true);
    expect(dataChanges(connection, { ...moved, noToken: true })).toEqual({
      statement_url: 'https://other.test/st',
      statement_token: ''
    });
    expect(dataChanges(connection, { ...data, removeUrl: true })).toEqual({
      statement_url: '',
      statement_token: ''
    });
  });

  it('lists what stays unset after a save', () => {
    expect(missingParts(connection)).toEqual([ConnectionPart.WEBHOOK_SECRET]);
    expect(missingParts(connection, { ...data, removeUrl: true })).toHaveLength(3);
    const bare = { ...connection, statementUrl: '', hasStatementToken: false };
    expect(missingParts(bare)).toHaveLength(3);
    expect(
      missingParts(bare, { ...data, statementUrl: 'https://a.test', statementToken: 't' })
    ).toEqual([ConnectionPart.WEBHOOK_SECRET]);
  });

  it('needs issuer and client id before activation, not the secret', () => {
    expect(isSsoComplete(connection)).toBe(true);
    expect(isSsoComplete({ ...connection, hasSsoSecret: false })).toBe(true);
    expect(isSsoComplete({ ...connection, clientId: '' })).toBe(false);
    expect(isSsoComplete(undefined)).toBe(false);
  });

  it('accepts only public https statement URLs', () => {
    const ok = (statementUrl: string) =>
      dataEditSchemaFor({ ...connection, hasStatementToken: false }).safeParse({
        ...data,
        statementUrl
      }).success;
    expect([ok(''), ok('https://api.test/x')]).toEqual([true, true]);
    expect([ok('http://api.test'), ok('https://localhost/x'), ok('abc')]).toEqual(
      Array(3).fill(false)
    );
    expect(isSecureUrl('http://localhost:9000')).toBe(true);
  });
});
