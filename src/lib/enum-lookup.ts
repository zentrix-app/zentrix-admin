// Reads a backend string as an enum value; get() is undefined for one this version does not know
export const enumLookup = <T extends string>(values: Record<string, T>): Map<string, T> =>
  new Map(Object.values(values).map((v) => [v, v]));
