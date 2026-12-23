import { describe, expect, it } from 'bun:test';
import { escapeCell } from '@/lib/csv';

describe('escapeCell', () => {
  it('turns formula text into plain text', () => {
    expect(escapeCell('=1+1')).toBe("'=1+1");
    expect(escapeCell('=HYPERLINK("http://x.test","a")')).toBe(
      `"'=HYPERLINK(""http://x.test"",""a"")"`
    );
    expect(['+84901', '@SUM(A1)', '-1+1', '-', '\tx'].map(escapeCell)).toEqual([
      "'+84901",
      "'@SUM(A1)",
      "'-1+1",
      "'-",
      "'\tx"
    ]);
    expect(escapeCell('\r=1')).toBe(`"'\r'=1"`);
  });

  it('keeps numbers as numbers, negative ones too', () => {
    expect([-12.5, '-12.50', 0, '1234.5'].map(escapeCell)).toEqual([
      '-12.5',
      '-12.50',
      '0',
      '1234.5'
    ]);
  });

  it('stays plain text when Excel splits at semicolons', () => {
    expect(escapeCell('a;=1+1;b')).toBe(`"a;'=1+1;b"`);
    expect(escapeCell('a;"=1+1;b')).toBe(`"a;""'=1+1;b"`);
    expect(escapeCell('a\n=1+1;b')).toBe(`"a\n'=1+1;b"`);
    // Splits like Excel does with ';' as list separator: only a quote that opens a field counts
    for (const attack of ['a;=1+1;b', 'a;"=1+1;b', 'a\n@SUM(A1);b', 'a;-1+1;b', '=1;+1;b']) {
      const fields = `x,${escapeCell(attack)},y`.split(/[;\r\n]/);
      for (const field of fields) expect(field.replace(/^"+/, '')).not.toMatch(/^[=+\-@\t]/);
    }
    expect(escapeCell('Lan; Minh')).toBe('"Lan; Minh"');
  });

  it('quotes separators and line breaks', () => {
    expect(escapeCell('a\rb')).toBe('"a\rb"');
    expect(escapeCell('a,b')).toBe('"a,b"');
    expect([escapeCell(null), escapeCell('Trần Lan')]).toEqual(['', 'Trần Lan']);
  });
});
