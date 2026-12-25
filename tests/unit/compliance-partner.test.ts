import { afterEach, describe, expect, it } from 'bun:test';
import { NextRequest } from 'next/server';
import { GET } from '@/app/api/admin/[...path]/route';
import { billingService } from '@/features/billing/api/service';
import { EmailDelivery } from '@/features/billing/api/types';
import { toEndpoint } from '@/features/developers/api/mapper';
import { WebhookStatus } from '@/features/developers/api/types';
import { toKycRow } from '@/features/kyc/api/mapper';
import { kycService } from '@/features/kyc/api/service';
import { toMember } from '@/features/members/api/mapper';
import { MemberStatus } from '@/features/members/api/types';
import { MEMBER_FILTER_PREDICATE, MemberFilter } from '@/features/members/constants';
import type { AdminMemberRaw } from '@/lib/services/admin.types';
import { ApiError } from '@/lib/services/base.service';
import { complianceApi } from '@/lib/services/compliance.service';
import type { KycRowRaw } from '@/lib/services/compliance.types';
import type { EmailLogRaw } from '@/lib/services/email.types';
import { walletService } from '@/lib/services/wallet.service';

const realFetch = globalThis.fetch;
afterEach(() => {
  globalThis.fetch = realFetch;
});

const answer = (make: (url: string, init?: RequestInit) => Response) => {
  globalThis.fetch = (async (url: string, init?: RequestInit) =>
    make(url, init)) as unknown as typeof fetch;
};

describe('identity documents through the gateway', () => {
  // Not valid UTF-8: decoding it as text would change the bytes
  const JPEG = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x80, 0xfe]);
  const read = () =>
    GET(
      new NextRequest('http://localhost:3001/api/admin/kyc/u1/documents/SELFIE', {
        headers: { cookie: 'zentrix_admin_access_token=t' }
      }),
      { params: Promise.resolve({ path: ['kyc', 'u1', 'documents', 'SELFIE'] }) }
    );

  it('keeps the image bytes and forbids storing them', async () => {
    answer(() => new Response(JPEG, { headers: { 'Content-Type': 'image/jpeg' } }));
    const res = await read();
    expect(new Uint8Array(await res.arrayBuffer())).toEqual(JPEG);
    expect(res.headers.get('content-type')).toBe('image/jpeg');
    expect(res.headers.get('cache-control')).toBe('no-store');
    expect(res.headers.get('x-content-type-options')).toBe('nosniff');
  });

  it('turns a refused document into an error, not an image', async () => {
    answer(() =>
      Response.json({ success: false, error: { message: 'x', status: 403 } }, { status: 403 })
    );
    const err = await complianceApi.kycDocument('u1', 'SELFIE').catch((e: unknown) => e);
    expect(err).toBeInstanceOf(ApiError);
    expect((err as ApiError).statusCode).toBe(403);
  });
});

describe('identity decisions', () => {
  it('names the reviewed submission exactly as the backend sent it', async () => {
    // Microseconds and offset would not survive a Date round trip
    const submitted = '2026-12-24T10:00:03.123456+07:00';
    const { submittedAt } = toKycRow({ submitted_at: submitted } as KycRowRaw);
    const bodies: unknown[] = [];
    answer((_, init) => {
      bodies.push(JSON.parse(String(init?.body)));
      return Response.json({ success: true, data: {} });
    });
    await kycService.approve({ tenantUserId: 'u1', submittedAt });
    await kycService.reject({ tenantUserId: 'u1', submittedAt, reason: 'ảnh mờ' });
    expect(bodies).toEqual([
      { submitted_at: submitted },
      { submitted_at: submitted, reason: 'ảnh mờ' }
    ]);
  });
});

describe('suspended members', () => {
  const raw = {
    tenant_user_id: 'u1',
    name: 'An',
    role: 'F2',
    status: 'SUSPENDED',
    status_reason: 'nghi gian lận',
    parent_tenant_user_id: null,
    accounts: [],
    available_balance: '-1',
    held_balance: '3.5',
    created_at: '2026-12-01T00:00:00Z'
  } as unknown as AdminMemberRaw;

  it('shows the suspension over other states and still counts as unlinked', () => {
    const member = toMember(raw);
    expect([member.status, member.statusReason]).toEqual([MemberStatus.SUSPENDED, 'nghi gian lận']);
    expect(member.heldBalance).toBe(3.5);
    expect(MEMBER_FILTER_PREDICATE[MemberFilter.UNLINKED](member)).toBe(true);
  });
});

describe('replacing the F0', () => {
  it('leaves the code out when the old one is taken over', async () => {
    const bodies: unknown[] = [];
    answer((_, init) => {
      bodies.push(JSON.parse(String(init?.body)));
      return Response.json({ success: true, data: {} });
    });
    const input = { tenantId: 't1', userId: 5, reason: 'nghỉ' };
    await walletService.replaceF0(input);
    await walletService.replaceF0({ ...input, referralCode: 'TU99' });
    expect(bodies).toEqual([
      { tenant_id: 't1', new_user_id: 5, reason: 'nghỉ' },
      { tenant_id: 't1', new_user_id: 5, referral_code: 'TU99', reason: 'nghỉ' }
    ]);
  });
});

describe('invoice email state', () => {
  const log = (over: Partial<EmailLogRaw>): EmailLogRaw => ({
    id: 'e',
    template: 'INVOICE_ISSUED',
    recipient: 'a@b.test',
    from_email: 'z@z.test',
    subject: 'Hóa đơn INV-1 kỳ 11/2026',
    status: 'SENT',
    error: '',
    is_test: false,
    resendable: true,
    resent_from: null,
    created_at: '2026-12-01T00:00:00Z',
    ...over
  });
  const delivery = (rows: EmailLogRaw[], issuedAt = '2026-01-01T00:00:00Z') => {
    answer(() => Response.json({ success: true, data: rows }));
    return billingService.emailDelivery({ number: 'INV-1', issuedAt }, 'a@b.test');
  };

  it('counts only real emails about this invoice', async () => {
    expect(await delivery([log({})])).toBe(EmailDelivery.SENT);
    expect(await delivery([log({ is_test: true })])).toBe(EmailDelivery.NOT_FOUND);
    expect(await delivery([log({ subject: 'Hóa đơn INV-2' })])).toBe(EmailDelivery.NOT_FOUND);
    expect(await delivery([log({ status: 'FAILED' })])).toBe(EmailDelivery.FAILED);
    expect(await delivery([log({}), log({ status: 'FAILED' })])).toBe(EmailDelivery.SENT);
  });

  it('waits for the queue right after issuing', async () => {
    expect(await delivery([], new Date().toISOString())).toBe(EmailDelivery.PENDING);
  });
});

describe('webhook endpoints', () => {
  it('keeps "nothing sent" apart from a zero rate and distrusts unknown states', () => {
    const raw = {
      id: 'w',
      url: 'https://a.test',
      events: ['trade.created', 'future.event'],
      status: 'PAUSED_BY_SERVER',
      success_rate_24h: null,
      created_at: '',
      secret_rotated_at: ''
    };
    expect(toEndpoint(raw).successRate24h).toBeUndefined();
    expect(toEndpoint({ ...raw, success_rate_24h: 0 }).successRate24h).toBe(0);
    expect(toEndpoint(raw).status).toBe(WebhookStatus.FAILING);
  });
});
