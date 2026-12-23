import type { BlockRangeDto } from '../api/types';

export const blockCount = (ranges: BlockRangeDto[]): number =>
  ranges.reduce((sum, r) => sum + r.to - r.from + 1, 0);

// Sorts ranges and joins the ones that touch
export function mergeRanges(ranges: BlockRangeDto[]): BlockRangeDto[] {
  const out: BlockRangeDto[] = [];
  for (const range of ranges.toSorted((a, b) => a.from - b.from)) {
    const last = out.at(-1);
    if (last && range.from <= last.to + 1) last.to = Math.max(last.to, range.to);
    else out.push({ ...range });
  }
  return out;
}

// Cuts a range into pieces of at most `size` blocks
export function splitRange({ from, to }: BlockRangeDto, size: number): BlockRangeDto[] {
  const out: BlockRangeDto[] = [];
  for (let start = from; start <= to; start += size) {
    out.push({ from: start, to: Math.min(to, start + size - 1) });
  }
  return out;
}
