// Exact money math on decimal strings, matching the backend's NUMERIC(20,6)
const SCALE = 6;
const UNIT = BigInt(1_000_000);
export const ZERO_MICRO = BigInt(0);
const DECIMAL_RE = /^(-?)(\d{1,14})(?:\.(\d{1,6}))?$/;
const MIN_FRACTION = 2;

// Micro units, or null when the text is not a decimal with at most 6 places
export function toMicro(text: string): bigint | null {
  const match = DECIMAL_RE.exec(text.trim());
  if (!match) return null;
  const [, sign, whole, fraction = ''] = match;
  const micro = BigInt(whole) * UNIT + BigInt(fraction.padEnd(SCALE, '0'));
  return sign ? -micro : micro;
}

const parts = (micro: bigint) => {
  const abs = micro < ZERO_MICRO ? -micro : micro;
  return { whole: abs / UNIT, fraction: String(abs % UNIT).padStart(SCALE, '0') };
};

// Plain decimal string for a request body: -5.25
export function fromMicro(micro: bigint): string {
  const { whole, fraction } = parts(micro);
  const trimmed = fraction.replace(/0+$/, '');
  return `${micro < ZERO_MICRO ? '-' : ''}${whole}${trimmed && `.${trimmed}`}`;
}

// Exact a - b; unreadable input counts as zero
export const subtractDecimal = (a: string, b: string): string =>
  fromMicro((toMicro(a) ?? ZERO_MICRO) - (toMicro(b) ?? ZERO_MICRO));

// Exact total; unreadable input counts as zero
export const sumDecimal = (...amounts: string[]): string =>
  fromMicro(amounts.reduce((total, a) => total + (toMicro(a) ?? ZERO_MICRO), ZERO_MICRO));

// Display text with 2 to 6 decimals: 1,234.50, −0.000001
export function formatMicro(micro: bigint, signed = false): string {
  const { whole, fraction } = parts(micro);
  const shown = fraction.replace(/0+$/, '').padEnd(MIN_FRACTION, '0');
  const plus = signed && micro > ZERO_MICRO ? '+' : '';
  return `${micro < ZERO_MICRO ? '−' : plus}${whole.toLocaleString('en-US')}.${shown}`;
}

// Display text for a backend decimal; unreadable input is shown as it came
export function formatDecimal(text: string, signed = false): string {
  const micro = toMicro(text);
  return micro === null ? text : formatMicro(micro, signed);
}
