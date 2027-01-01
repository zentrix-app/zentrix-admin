import { describe, expect, it } from 'bun:test';
import { toTenantConnection, type TenantConnectionDto } from '@/features/tenants/api/connection';
import { TenantStatus, type TenantDto } from '@/features/tenants/api/types';
import {
  callbacksToSend,
  handoffText,
  memberSignInUrl,
  webhookUrl
} from '@/features/tenants/utils/handoff';
import { isNewTenant } from '@/features/tenants/utils/new-tenant';
import { suggestTenantCode } from '@/features/tenants/utils/suggest-code';
import { infoSchema } from '@/features/tenants/components/form/schemas';
import { activationBlock, SetupStep, setupSteps } from '@/features/tenants/utils/setup-steps';

const CALLBACK = 'https://app.test/auth/sso/callback';
const LOCAL = 'http://localhost:3000/auth/sso/callback';
const BROKER = 'https://broker.test';

const blank = toTenantConnection({
  sso: {
    issuer: null,
    client_id: null,
    has_secret: false,
    redirect_uris: [CALLBACK, LOCAL],
    redirect_shared_with: []
  },
  webhook: { url_path: '/api/v1/brokers/webhooks/san-c', has_secret: false },
  statement: { url: null, has_token: false },
  enabled: true,
  updated_at: null
});
const withSso: TenantConnectionDto = { ...blank, issuer: 'https://id.test', clientId: 'zentrix' };
const newTenant = { isActive: false } as TenantDto;

const doneSteps = (tenant: TenantDto, connection: TenantConnectionDto) =>
  setupSteps(tenant, connection)
    .filter((s) => s.done)
    .map((s) => s.step);
const stepOf = (tenant: TenantDto, connection: TenantConnectionDto, step: SetupStep) =>
  setupSteps(tenant, connection).find((s) => s.step === step);

describe('tenant setup steps', () => {
  it('starts with nothing done and activation blocked', () => {
    expect(doneSteps(newTenant, blank)).toEqual([]);
    expect(stepOf(newTenant, blank, SetupStep.ACTIVATE)?.blocked).toBe(true);
  });

  it('allows activation once SSO is saved, without webhook or statement', () => {
    expect(doneSteps(newTenant, withSso)).toEqual([SetupStep.HANDOFF, SetupStep.SSO]);
    expect(stepOf(newTenant, withSso, SetupStep.ACTIVATE)?.blocked).toBe(false);
  });

  it('blocks activation while another tenant holds the callback', () => {
    const shared = { ...withSso, sharedWith: ['san-a'] };
    expect(activationBlock(shared)).toContain('san-a');
    expect(stepOf(newTenant, shared, SetupStep.ACTIVATE)?.blocked).toBe(true);
    expect(doneSteps(newTenant, shared)).toEqual([SetupStep.SSO]);
  });

  it('needs both the address and the token for statements', () => {
    const urlOnly = { ...blank, statementUrl: 'https://api.test/st' };
    expect(doneSteps(newTenant, urlOnly)).toEqual([]);
    expect(doneSteps(newTenant, { ...urlOnly, hasStatementToken: true })).toEqual([
      SetupStep.STATEMENT
    ]);
  });

  it('says so when waiting for data is pointless', () => {
    const active = { isActive: true } as TenantDto;
    expect(stepOf(active, withSso, SetupStep.FIRST_DATA)?.blocked).toBeUndefined();
    expect(stepOf(active, { ...withSso, enabled: false }, SetupStep.FIRST_DATA)?.blocked).toBe(
      true
    );
  });
});

describe('information for the broker', () => {
  it('leaves local callbacks out unless there is nothing else', () => {
    expect(callbacksToSend(blank)).toEqual([CALLBACK]);
    expect(callbacksToSend({ ...blank, redirectUris: [LOCAL] })).toEqual([LOCAL]);
  });

  it('never hands over a callback that belongs to another tenant', () => {
    const text = handoffText('Sàn C', { ...blank, sharedWith: ['san-a'] }, BROKER);
    expect(text).not.toContain(CALLBACK);
    expect(text).not.toContain('san-a');
  });

  it('joins the public broker address and the webhook path', () => {
    expect(webhookUrl(blank, BROKER)).toBe(`${BROKER}/api/v1/brokers/webhooks/san-c`);
    expect(webhookUrl(blank, '')).toBe('');
    expect(handoffText('Sàn C', blank, BROKER)).toContain(webhookUrl(blank, BROKER));
  });

  it('works with a backend that does not report callbacks yet', () => {
    const old = toTenantConnection({
      sso: { issuer: null, client_id: null, has_secret: false },
      webhook: { url_path: '/w', has_secret: false },
      statement: { url: null, has_token: false },
      enabled: true,
      updated_at: null
    });
    expect([old.redirectUris, old.sharedWith]).toEqual([[], []]);
  });
});

describe('sign-in page of a broker', () => {
  it('is the address of its own callback, and nothing while another tenant holds it', () => {
    const own = { ...blank, redirectUris: ['https://san-c-portal.test/auth/sso/callback'] };
    expect(memberSignInUrl(own)).toBe('https://san-c-portal.test');
    expect(handoffText('Sàn C', own, BROKER)).toContain('https://san-c-portal.test\n');
    expect(memberSignInUrl({ ...own, sharedWith: ['san-a'] })).toBe('');
    expect(memberSignInUrl({ ...own, redirectUris: [] })).toBe('');
  });
});

describe('fewer steps for a new tenant', () => {
  it('skips confirmations only while nothing can be running', () => {
    const tenant = (over: Partial<TenantDto>) =>
      ({ status: TenantStatus.SETUP, ...over }) as TenantDto;
    expect(isNewTenant(tenant({}))).toBe(true);
    expect(isNewTenant(tenant({ lastTradeAt: '2026-12-01T00:00:00Z' }))).toBe(false);
    expect(isNewTenant(tenant({ status: TenantStatus.PAUSED }))).toBe(false);
    expect(isNewTenant(tenant({ status: TenantStatus.ACTIVE }))).toBe(false);
  });

  it('suggests a code the form accepts', () => {
    expect(suggestTenantCode('Sàn Đối Tác C')).toBe('san-doi-tac-c');
    expect(suggestTenantCode('  ABC -- Markets (VN)! ')).toBe('abc-markets-vn');
    expect(suggestTenantCode('!!!')).toBe('');
    const long = suggestTenantCode(`${'a'.repeat(49)} b`);
    expect(infoSchema.safeParse({ name: 'x', code: long }).success).toBe(true);
  });
});
