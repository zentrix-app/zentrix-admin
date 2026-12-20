'use client';

import * as React from 'react';

// Keeps the last non-null value so a closing sheet keeps its content while it animates out
export function useRetained<T>(value: T | null): T | null {
  const [kept, setKept] = React.useState<T | null>(value);
  if (value !== null && value !== kept) setKept(value);
  return value ?? kept;
}
