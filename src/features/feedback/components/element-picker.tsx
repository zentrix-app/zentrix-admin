'use client';

import * as React from 'react';
import { createPortal } from 'react-dom';
import { ZButton } from '@/components/zentrix/primitives';
import type { FeedbackTarget } from '../api/types';
import { describeElement, findElementAt } from '../lib/element-target';
import { readPageLocation } from '../lib/page-location';

const HINT = 'Bấm vào phần bạn muốn góp ý';
// Disabled buttons ignore the pointer, but a greyed-out button is worth reporting
const PICK_DISABLED_CSS = ':disabled { pointer-events: auto !important; }';

interface ElementPickerProps {
  onPick: (target: FeedbackTarget) => void;
  onCancel: () => void;
}

// Covers the page, so a click selects an element instead of activating it
export function ElementPicker({ onPick, onCancel }: ElementPickerProps) {
  const [box, setBox] = React.useState<DOMRect | null>(null);
  const bar = React.useRef<HTMLDivElement>(null);

  // The button that had the focus went away with the form
  React.useEffect(() => bar.current?.querySelector('button')?.focus(), []);

  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel();
    };
    // The box is in viewport coordinates, so it is wrong as soon as anything scrolls
    const clearBox = () => setBox(null);
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('scroll', clearBox, true);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('scroll', clearBox, true);
    };
  }, [onCancel]);

  return createPortal(
    <div data-feedback-picker>
      <style>{PICK_DISABLED_CSS}</style>
      <button
        type='button'
        // Picking needs a pointer position; the keyboard gets the cancel button and Escape
        tabIndex={-1}
        aria-label={HINT}
        className='fixed inset-0 z-50 cursor-crosshair'
        onPointerMove={(e) =>
          setBox(findElementAt(e.clientX, e.clientY)?.getBoundingClientRect() ?? null)
        }
        onClick={(e) => {
          const element = findElementAt(e.clientX, e.clientY);
          if (element) onPick({ element: describeElement(element), page: readPageLocation() });
        }}
      />
      {box && (
        <div
          className='border-z-primary bg-z-primary-soft pointer-events-none fixed z-50 rounded-md border-2'
          style={{ left: box.left, top: box.top, width: box.width, height: box.height }}
        />
      )}
      <div
        ref={bar}
        role='status'
        className='border-z-line bg-z-surface text-z-fg shadow-z-pop pointer-events-none fixed bottom-[calc(72px+env(safe-area-inset-bottom))] left-1/2 z-50 flex w-max max-w-[calc(100vw-32px)] -translate-x-1/2 items-center gap-3 rounded-2xl border py-2 pr-2 pl-4 text-[13px] min-[901px]:bottom-6'
      >
        <span>{HINT}</span>
        <ZButton size='sm' className='pointer-events-auto' onClick={onCancel}>
          Quay lại
        </ZButton>
      </div>
    </div>,
    document.body
  );
}
