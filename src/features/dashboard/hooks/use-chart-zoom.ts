'use client';

import * as React from 'react';

export type ZoomWindow = [number, number];

const MIN_ZOOM_POINTS = 2;

// Drag-to-zoom over row indices plus Shift+←/→ panning; a new reset key drops the zoom
export function useChartZoom(length: number, resetKey: string) {
  const key = `${resetKey}:${length}`;
  const [stored, setStored] = React.useState<{ key: string; win: ZoomWindow } | null>(null);
  const [drag, setDrag] = React.useState<ZoomWindow | null>(null);
  const zoom = stored?.key === key ? stored.win : null;
  const setZoom = (win: ZoomWindow | null) => setStored(win ? { key, win } : null);

  const view: ZoomWindow = zoom ?? [0, Math.max(0, length - 1)];

  const start = (i: number) => setDrag([view[0] + i, view[0] + i]);
  const move = (i: number) => setDrag((d) => (d ? [d[0], view[0] + i] : d));
  const end = () => {
    if (drag) {
      const [a, b] = [Math.min(...drag), Math.max(...drag)];
      if (b - a + 1 >= MIN_ZOOM_POINTS) setZoom([a, b]);
    }
    setDrag(null);
  };

  // Without a zoom, the first press narrows to the latest half of the range
  const pan = (step: number) => {
    if (length < MIN_ZOOM_POINTS * 2) return;
    const half = Math.max(MIN_ZOOM_POINTS, Math.floor(length / 2));
    const [a, b] = zoom ?? [length - half, length - 1];
    const shift = Math.max(-a, Math.min(length - 1 - b, step));
    setZoom([a + shift, b + shift]);
  };

  const reset = () => setZoom(null);

  return { zoom, view, drag, start, move, end, pan, reset };
}
