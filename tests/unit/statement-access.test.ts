import { afterEach, describe, expect, it } from 'bun:test';
import { statementService } from '@/features/statements/api/service';
import { PULL_FORBIDDEN, UPLOAD_SUPER_ADMIN_ONLY } from '@/features/statements/constants';
import { pullErrorText, uploadErrorText } from '@/features/statements/lib/error-text';
import { CAPABILITIES, Access } from '@/features/team/constants';

const realFetch = globalThis.fetch;
afterEach(() => {
  globalThis.fetch = realFetch;
});

// The error shape the gateway proxy answers with
const answer = (status: number, message: string) => {
  globalThis.fetch = (async () =>
    Response.json(
      { success: false, error: { message, status } },
      { status }
    )) as unknown as typeof fetch;
};
const upload = () =>
  statementService
    .uploadReport({ tenantId: 't1', file: new File(['a'], 'a.csv') })
    .catch((err: unknown) => err);
const pull = () =>
  statementService
    .pullStatement({ brokerCode: 'b', date: '2026-12-01' })
    .catch((err: unknown) => err);

describe('statement permissions', () => {
  it('explains a refused upload and a refused pull', async () => {
    answer(403, 'forbidden');
    expect(uploadErrorText(await upload())).toStartWith(UPLOAD_SUPER_ADMIN_ONLY);
    expect(pullErrorText(await pull())).toBe(PULL_FORBIDDEN);
  });

  it('keeps the backend message for any other failure', async () => {
    answer(422, 'line 3: bad date');
    expect(uploadErrorText(await upload())).toBe('line 3: bad date');
    expect(pullErrorText(await pull())).toBe('line 3: bad date');
  });

  it('lists uploading as super admin only and pulling as allowed in scope', () => {
    const access = (text: string) => CAPABILITIES.find((c) => c.label.startsWith(text))?.operator;
    expect(access('Tải file sao kê')).toBe(Access.NONE);
    expect(access('Kéo lại sao kê')).toBe(Access.SCOPED);
  });
});
