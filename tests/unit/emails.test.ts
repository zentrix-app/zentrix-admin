import { afterEach, describe, expect, it } from 'bun:test';
import { toEmailLog, toEmailSettings } from '@/features/emails/api/mapper';
import { emailService } from '@/features/emails/api/service';
import { EmailStatus } from '@/features/emails/api/types';
import {
  emailContentSchema,
  emailSettingsSchema,
  placeholderProblem
} from '@/features/emails/schema';
import { visibleNavGroups } from '@/config/admin-nav-config';
import { AdminRole } from '@/features/team/api/types';
import { roleCan } from '@/features/team/capabilities';

const realFetch = globalThis.fetch;
afterEach(() => {
  globalThis.fetch = realFetch;
});

const VARIABLES = [{ name: 'code', label: 'Mã', sample: '1' }];
const CONTENT = { subject: 'Mã {{code}}', title: 'T', body: 'B', note: '' };

describe('email text rules', () => {
  const schema = emailContentSchema(VARIABLES);

  it('accepts known placeholders and an empty note', () => {
    expect(schema.safeParse(CONTENT).success).toBe(true);
    expect(schema.safeParse({ ...CONTENT, body: '{{ code }}' }).success).toBe(true);
  });

  it('refuses unknown or broken placeholders, empty and long text', () => {
    for (const bad of [
      { body: '{{otp}}' },
      { body: '{{code' },
      { title: ' ' },
      { subject: 'a'.repeat(151) }
    ]) {
      expect(schema.safeParse({ ...CONTENT, ...bad }).success).toBe(false);
    }
    expect(placeholderProblem('{{otp}}', new Set(['code']))).toContain('{{otp}}');
  });

  it('checks the sender', () => {
    const ok = (fromName: string, fromEmail: string) =>
      emailSettingsSchema.safeParse({ fromName, fromEmail }).success;
    expect(ok('', '')).toBe(true);
    expect(ok('Zentrix Việt Nam', 'hello@zentrix.cash')).toBe(true);
    expect(ok('boss@bank.vn', '')).toBe(false);
    expect(ok('a\nb', '')).toBe(false);
    expect(ok('', 'nope')).toBe(false);
  });
});

describe('email data', () => {
  const log = {
    id: '1',
    template: 'X',
    recipient: 'a@b.vn',
    from_email: '',
    subject: 's',
    error: '',
    is_test: false,
    resendable: false,
    resent_from: null,
    created_at: '2026-12-24T00:00:00Z'
  };

  it('never shows an unknown status as sent', () => {
    expect(toEmailLog({ ...log, status: 'SENT' }).status).toBe(EmailStatus.SENT);
    expect(toEmailLog({ ...log, status: 'QUEUED' }).status).toBe(EmailStatus.FAILED);
  });

  it('knows when the server only pretends to send', () => {
    const raw = {
      from_name: '',
      from_email: '',
      default_from_name: 'Z',
      default_from_email: 'z@z.vn',
      broker_linked: false,
      updated_at: null,
      updated_by_email: null
    };
    expect(toEmailSettings({ ...raw, provider: 'mock' }).delivers).toBe(false);
    expect(toEmailSettings({ ...raw, provider: 'smtp' }).delivers).toBe(true);
  });

  it('calls the email API through the gateway', async () => {
    const calls: string[] = [];
    globalThis.fetch = (async (url: string, init?: RequestInit) => {
      calls.push(`${init?.method} ${url.replace(/^https?:\/\/[^/]+/, '')}`);
      return Response.json({ success: true, data: null });
    }) as unknown as typeof fetch;
    expect(await emailService.templates()).toEqual([]);
    await emailService.saveContent({ key: 'WALLET_OTP', content: CONTENT });
    await emailService.resetContent('WALLET_OTP');
    await emailService.sendTest({ key: 'WALLET_OTP', recipient: 'a@b.vn', content: CONTENT });
    await emailService.logs({ status: EmailStatus.FAILED, search: '  ' }, 2, 50);
    await emailService.resend('id-1');
    expect(calls).toEqual([
      'GET /api/admin/emails/templates',
      'PUT /api/admin/emails/templates/WALLET_OTP/content',
      'DELETE /api/admin/emails/templates/WALLET_OTP/content',
      'POST /api/admin/emails/templates/WALLET_OTP/test',
      'GET /api/admin/emails/logs?status=FAILED&page=2&page_size=50',
      'POST /api/admin/emails/logs/id-1/resend'
    ]);
  });
});

it('hides the email page from operators', () => {
  const urls = (role: AdminRole) =>
    visibleNavGroups((c) => roleCan(role, c)).flatMap((g) => g.items.map((i) => i.url as string));
  expect(urls(AdminRole.SUPER_ADMIN)).toContain('/emails');
  expect(urls(AdminRole.OPERATOR)).not.toContain('/emails');
});
