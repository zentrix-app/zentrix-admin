import { afterEach, describe, expect, it } from 'bun:test';
import { FormApi } from '@tanstack/react-form';
import { NextRequest } from 'next/server';
import * as adminApi from '@/app/api/admin/[...path]/route';
import * as adminAuth from '@/app/api/auth/admin/[...path]/route';
import { ADMIN_ROUTES, routeCapability, visibleNavGroups } from '@/config/admin-nav-config';
import { auditActionLabel } from '@/features/team/audit-labels';
import { auditChanges, toAuditParams, toCredentials } from '@/features/team/api/mapper';
import { AdminRole } from '@/features/team/api/types';
import { Capability, roleCan } from '@/features/team/capabilities';
import {
  accessBody,
  changedAccess,
  changePasswordSchema,
  createAdminSchema
} from '@/features/team/schema';
import { hasTenantAccess, mapCurrentAdmin, normalizeRole } from '@/features/team/utils/access';
import { submitFresh } from '@/lib/form-submit';
import { createProxyHandler } from '@/lib/gateway/generic-proxy';
import { teamApi } from '@/lib/services/team.service';

const T1 = '11111111-1111-1111-1111-111111111111';
const T2 = '22222222-2222-2222-2222-222222222222';
const realFetch = globalThis.fetch;

const account = {
  id: 'a1',
  email: 'op@example.com',
  name: 'Op',
  role: 'OPERATOR',
  all_tenants: false,
  tenant_ids: [T1],
  status: 'ACTIVE',
  two_factor_enabled: true,
  last_login_at: null,
  created_at: '2026-12-01T00:00:00Z'
};

function stubFetch(handler: (url: string, init?: RequestInit) => Response) {
  const calls: { url: string; init?: RequestInit }[] = [];
  globalThis.fetch = (async (url: string | URL | Request, init?: RequestInit) => {
    calls.push({ url: String(url), init });
    return handler(String(url), init);
  }) as typeof fetch;
  return calls;
}

afterEach(() => {
  globalThis.fetch = realFetch;
});

describe('admin access', () => {
  it('limits an operator to the assigned tenants', () => {
    const admin = mapCurrentAdmin(account);
    expect(hasTenantAccess(admin, T1)).toBe(true);
    expect(hasTenantAccess(admin, T2)).toBe(false);
  });

  it('gives a super admin every tenant and an unknown role nothing extra', () => {
    expect(hasTenantAccess(mapCurrentAdmin({ ...account, role: 'SUPER_ADMIN' }), T2)).toBe(true);
    expect(hasTenantAccess(mapCurrentAdmin({ ...account, role: 'OWNER' }), T2)).toBe(false);
  });

  it('denies everything while the admin is unknown', () => {
    expect(hasTenantAccess(undefined, T1)).toBe(false);
  });

  it('opens each page only to the roles the backend serves it to', () => {
    const urls = (role: string) =>
      visibleNavGroups((c) => roleCan(normalizeRole(role), c)).flatMap((g) =>
        g.items.map((i) => i.url as string)
      );
    const { team, emails, audit, vault, flags, kyc, support, settlements, statements } =
      ADMIN_ROUTES;
    expect(urls('SUPER_ADMIN')).toEqual(expect.arrayContaining([team, emails, audit]));
    expect(urls('OPERATOR')).toEqual(expect.arrayContaining([audit, vault, flags, kyc, support]));
    expect(urls('OPERATOR')).not.toContain(team);
    for (const role of ['TENANT', 'OWNER']) {
      expect(urls(role)).toEqual(expect.arrayContaining([settlements, statements]));
      for (const url of [team, emails, audit, vault, flags, kyc, support]) {
        expect(urls(role)).not.toContain(url);
      }
    }
  });

  it('guards a page under a public one by its own right', () => {
    expect(routeCapability('/tenants/new')).toBe(Capability.MANAGE_TENANT);
    expect(routeCapability('/tenants/acme')).toBeUndefined();
    expect(routeCapability('/kyc/some-id')).toBe(Capability.REVIEW_KYC);
  });
});

describe('admin forms', () => {
  const base = { email: 'a@b.co', name: ' An ', role: AdminRole.OPERATOR };

  it('never gives a broker account every tenant', () => {
    const value = { ...base, role: AdminRole.TENANT, allTenants: true, tenantIds: [] };
    expect(createAdminSchema.safeParse(value).success).toBe(false);
    expect(accessBody({ ...value, tenantIds: [T1] })).toMatchObject({
      all_tenants: false,
      tenant_ids: [T1]
    });
  });

  it('needs a tenant scope for an operator but not for a super admin', () => {
    const none = { ...base, allTenants: false, tenantIds: [] };
    expect(createAdminSchema.safeParse(none).success).toBe(false);
    expect(createAdminSchema.safeParse({ ...none, role: AdminRole.SUPER_ADMIN }).success).toBe(
      true
    );
  });

  it('sends an empty tenant list with full scope', () => {
    expect(accessBody({ ...base, allTenants: true, tenantIds: [T1] })).toEqual({
      name: 'An',
      role: AdminRole.OPERATOR,
      all_tenants: true,
      tenant_ids: []
    });
  });

  it('sends only what was edited, so a rename cannot undo a demotion', () => {
    const before = { ...base, allTenants: false, tenantIds: [T1, T2] };
    const boss = { ...before, role: AdminRole.SUPER_ADMIN };
    expect(changedAccess(boss, { ...boss, name: 'Mới' })).toEqual({ name: 'Mới' });
    expect(changedAccess(before, { ...before, name: 'Mới' })).toEqual({ name: 'Mới' });
    expect(changedAccess(before, { ...before, tenantIds: [T2, T1] })).toEqual({});
    expect(changedAccess(before, { ...before, tenantIds: [T1] })).toEqual({ tenant_ids: [T1] });
    expect(changedAccess(before, { ...before, allTenants: true })).toEqual({
      all_tenants: true,
      tenant_ids: []
    });
    expect(changedAccess(before, boss)).toEqual({ role: AdminRole.SUPER_ADMIN });
    // The scope picked for a new operator always travels with the role
    expect(changedAccess(boss, before)).toMatchObject({
      role: AdminRole.OPERATOR,
      all_tenants: false,
      tenant_ids: [T1, T2]
    });
  });

  it('checks the password length in characters and bytes', () => {
    const parse = (next: string) =>
      changePasswordSchema.safeParse({ current: 'old', next, confirm: next, totp: '123456' })
        .success;
    expect(parse('a'.repeat(11))).toBe(false);
    expect(parse('a'.repeat(12))).toBe(true);
    expect(parse('a'.repeat(73))).toBe(false);
    expect(parse('ế'.repeat(25))).toBe(false);
  });
});

describe('forms with rules across fields', () => {
  it('submits once the other field is fixed', async () => {
    let saved = 0;
    const next = 'a'.repeat(12);
    const form = new FormApi({
      onSubmitMeta: {},
      defaultValues: { current: 'old', next, confirm: 'different', totp: '123456' },
      validators: { onSubmit: changePasswordSchema },
      onSubmit: () => {
        saved += 1;
      }
    });
    form.mount();
    await submitFresh(form);
    expect(saved).toBe(0);
    form.setFieldValue('next', 'different-but-long');
    form.setFieldValue('confirm', 'different-but-long');
    await submitFresh(form);
    expect(saved).toBe(1);
  });

  it('accepts all tenants after the missing-tenant error', async () => {
    let saved = 0;
    const form = new FormApi({
      onSubmitMeta: {},
      defaultValues: {
        email: 'a@b.co',
        name: 'An',
        role: AdminRole.OPERATOR as AdminRole,
        allTenants: false,
        tenantIds: [] as string[]
      },
      validators: { onSubmit: createAdminSchema },
      onSubmit: () => {
        saved += 1;
      }
    });
    form.mount();
    await submitFresh(form);
    expect(saved).toBe(0);
    form.setFieldValue('allTenants', true);
    await submitFresh(form);
    expect(saved).toBe(1);
  });
});

describe('team mapping', () => {
  it('reads the secret from the TOTP URI', () => {
    const uri = 'otpauth://totp/Z:op?secret=ABC234&issuer=Z';
    const out = toCredentials({ admin: account, temporary_password: 'tmp', totp_uri: uri });
    expect(out.totpSecret).toBe('ABC234');
    expect(out.temporaryPassword).toBe('tmp');
  });

  it('lists only changed audit fields', () => {
    expect(auditChanges({ a: 1, b: 2 }, { a: 1, b: 3, c: { d: 1 } })).toEqual([
      { field: 'b', before: '2', after: '3' },
      { field: 'c', before: undefined, after: '{"d":1}' }
    ]);
    expect(auditChanges(null, null)).toEqual([]);
  });

  it('includes the whole last day of the filter', () => {
    const params = toAuditParams({ fromDay: '2026-12-01', toDay: '2026-12-31' }, 2, 50);
    expect(params).toMatchObject({ from: '2026-12-01', to: '2027-01-01', page: 2, page_size: 50 });
  });

  it('labels every action the backends write', () => {
    // Keep in step with the adminaccess entries of backend-go and broker-connections
    const written = `
      withdrawal.request withdrawal.approve withdrawal.reject withdrawal.confirm withdrawal.fail
      wallet.freeze wallet.unfreeze wallet.adjust auto_withdraw.update trade.ingest trade.clawback
      agreement.set_r1 agreement.set_r2 tree.create_f0 tree.register_trader tree.link
      statement.upload statement.csv_upload statement.pull statement.account_bindings
      tenant.create tenant.update connection.update connection.webhook_secret.rotate
      admin.create admin.update admin.credentials.reset admin.password.change
      plan.create plan.update plan.archive subscription.set subscription.cancel
      invoice.generate invoice.send invoice.void invoice.payment
      settlement.create settlement.payment settlement.payment_void settlement.release settlement.delete
      flag.update flag.override.set flag.override.delete`;
    const actions = written.trim().split(/\s+/);
    expect(actions.filter((a) => auditActionLabel(a) === a)).toEqual([]);
  });

  it('shows an unknown action code as is', () => {
    expect(auditActionLabel('invoice.send')).toBe('Phát hành hoá đơn');
    expect(auditActionLabel('new.thing')).toBe('new.thing');
  });
});

describe('admin proxies', () => {
  const METHODS = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'] as const;
  const request = (method: string, cookie = 'zentrix_admin_access_token=tok') =>
    new NextRequest('http://localhost:3001/api/auth/admin/admins', {
      method,
      headers: { cookie, origin: 'http://localhost:3001' }
    });

  it('forwards every method with the session token', async () => {
    const calls = stubFetch(() => Response.json({ success: true, data: [] }));
    for (const routes of [adminAuth, adminApi]) {
      for (const method of METHODS) {
        const context = { params: Promise.resolve({ path: ['admins'] }) };
        expect((await routes[method](request(method), context)).status).toBe(200);
      }
    }
    expect(calls.map((c) => c.init?.method)).toEqual([...METHODS, ...METHODS]);
    expect(
      calls.every((c) => new Headers(c.init?.headers).get('Authorization') === 'Bearer tok')
    ).toBe(true);
    expect(calls[0].url).toEndWith('/auth/admin/admins');
  });

  it('never proxies the admin login, which would expose tokens to scripts', async () => {
    const calls = stubFetch(() => Response.json({ data: { access_token: 'x' } }));
    for (const [segment, status] of [
      ['login', 404],
      ['LOGIN', 404],
      ['lo%67in', 400]
    ] as const) {
      const context = { params: Promise.resolve({ path: [segment] }) };
      expect((await adminAuth.POST(request('POST'), context)).status).toBe(status);
    }
    expect(calls).toHaveLength(0);
  });

  it('forbids caching answers that may hold one-time secrets', async () => {
    stubFetch(() => Response.json({ success: true, data: {} }));
    const context = { params: Promise.resolve({ path: ['admins'] }) };
    const res = await adminAuth.POST(request('POST'), context);
    expect(res.headers.get('Cache-Control')).toBe('no-store');
  });

  it('passes a 204 through without a body', async () => {
    stubFetch(() => new Response(null, { status: 204 }));
    const proxy = createProxyHandler({ name: 't', baseUrl: 'http://127.0.0.1:1', prefix: '' });
    const res = await proxy(request('DELETE'), { params: Promise.resolve({ path: ['x'] }) });
    expect(res.status).toBe(204);
  });
});

describe('session refresh in the browser', () => {
  const scope = globalThis as { window?: unknown };
  const realWindow = scope.window;
  const unauthorized = () =>
    Response.json({ success: false, error: { message: 'no', status: 401 } }, { status: 401 });
  const paths = (calls: { url: string }[]) =>
    calls.map((c) => new URL(c.url, 'http://localhost').pathname);

  afterEach(() => {
    scope.window = realWindow;
  });

  it('sends a wrong password once and does not refresh on that 401', async () => {
    // The client only refreshes when it runs in a browser
    scope.window = {};
    const calls = stubFetch((url) =>
      url.includes('/me/password')
        ? unauthorized()
        : Response.json({ success: true, data: account })
    );
    const body = { current_password: 'a', new_password: 'b', totp_code: '1' };
    await expect(teamApi.changePassword(body)).rejects.toThrow();
    expect(paths(calls)).toEqual(['/api/auth/admin/me', '/api/auth/admin/me/password']);
  });

  it('refreshes once when another admin route says the session expired', async () => {
    scope.window = {};
    let expired = true;
    const calls = stubFetch((url) => {
      if (url.includes('/refresh')) expired = false;
      return expired ? unauthorized() : Response.json({ success: true, data: [] });
    });
    await teamApi.admins();
    expect(paths(calls)).toEqual([
      '/api/auth/admin/admins',
      '/api/auth/refresh',
      '/api/auth/admin/admins'
    ]);
  });
});
