// Rounds values to `digits` so they add up exactly to the rounded total (largest remainder)
export function apportion(values: number[], total: number, digits: number): number[] {
  const scale = 10 ** digits;
  const scaled = values.map((v) => Math.max(0, v) * scale);
  const floors = scaled.map(Math.floor);
  let left = Math.round(total * scale) - floors.reduce((a, v) => a + v, 0);
  const order = scaled
    .map((v, i) => ({ i, frac: v - floors[i] }))
    .toSorted((a, b) => b.frac - a.frac);
  for (let k = 0; left > 0 && order.length; k = (k + 1) % order.length, left--) {
    floors[order[k].i] += 1;
  }
  return floors.map((v) => v / scale);
}

export const sum = (values: number[]): number => values.reduce((a, v) => a + v, 0);
