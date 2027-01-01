import { describe, expect, it } from 'bun:test';
import { selectorOf } from '@/features/feedback/lib/element-target';
import { toReportedPath } from '@/features/feedback/lib/page-location';

interface FakeElement {
  localName: string;
  id: string;
  parentElement: FakeElement | null;
  previousElementSibling: FakeElement | null;
  getAttribute: (name: string) => string | null;
}

const element = (
  localName: string,
  parentElement: FakeElement | null,
  { id = '', previous = null as FakeElement | null, label = null as string | null } = {}
): FakeElement => ({
  localName,
  id,
  parentElement,
  previousElementSibling: previous,
  getAttribute: () => label
});

const withBody = (run: (body: FakeElement) => void) => {
  const body = element('body', null);
  const real = Object.getOwnPropertyDescriptor(globalThis, 'document');
  Object.defineProperty(globalThis, 'document', { value: { body }, configurable: true });
  try {
    run(body);
  } finally {
    if (real) Object.defineProperty(globalThis, 'document', real);
    else Reflect.deleteProperty(globalThis, 'document');
  }
};

describe('selector of a picked element', () => {
  it('counts positions and never carries the aria-label, which often names a member', () => {
    withBody((body) => {
      const row = element('tr', body, { previous: element('tr', body) });
      const button = element('button', row, { label: 'Xem Nguyen Van A' });
      const selector = selectorOf(button as unknown as Element);
      expect(selector).toBe('tr:nth-of-type(2) > button:nth-of-type(1)');
    });
  });

  it('stops at an id fixed in code and skips generated ones', () => {
    withBody((body) => {
      const form = element('form', element('main', body), { id: 'trade-filters' });
      const input = element('input', form, { id: 'radix-_r_1_' });
      expect(selectorOf(input as unknown as Element)).toBe('#trade-filters > input:nth-of-type(1)');
    });
  });
});

describe('reported page path', () => {
  it('keeps the tab and filters but no search text, emails or record ids', () => {
    expect(toReportedPath('/tenants/demo', '?tab=settings')).toBe('/tenants/demo?tab=settings');
    expect(toReportedPath('/members', '?q=a%40b.c&status=ACTIVE')).toBe('/members?status=ACTIVE');
    expect(toReportedPath('/withdrawals', '?withdrawal=0190f0aa-0000&trade=x')).toBe(
      '/withdrawals'
    );
    expect(toReportedPath('/billing', '?status=a%20b%40c')).toBe('/billing');
  });
});
