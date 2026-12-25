'use client';

import * as React from 'react';
import { Icons } from '@/components/icons';
import { ZButton } from '@/components/zentrix/primitives';
import { ZModal } from '@/features/withdrawals/components/z-modal';
import { cn } from '@/lib/utils';

const QUARTER_TURN = 90;
const HALF_TURN = 180;
const FULL_TURN = 360;

interface DocumentViewerProps {
  label: string;
  url: string;
  onClose: () => void;
}

// Full-size look at one paper; phone photos often arrive sideways, hence the rotation
export function DocumentViewer({ label, url, onClose }: DocumentViewerProps) {
  const [zoomed, setZoomed] = React.useState(false);
  const [turn, setTurn] = React.useState(0);
  const sideways = turn % HALF_TURN !== 0;
  return (
    <ZModal
      open
      onOpenChange={(open) => !open && onClose()}
      tone='neu'
      icon={<Icons.media className='size-4' />}
      title={label}
      subtitle='Ảnh chỉ nằm trong bộ nhớ và mất khi đóng hồ sơ'
      className='top-6 max-h-[calc(100dvh-48px)] max-w-[960px]'
      footer={
        <>
          <ZButton size='sm' onClick={() => setTurn((turn + QUARTER_TURN) % FULL_TURN)}>
            <Icons.refresh /> Xoay
          </ZButton>
          <ZButton size='sm' aria-pressed={zoomed} onClick={() => setZoomed(!zoomed)}>
            {zoomed ? <Icons.minimize /> : <Icons.maximize />}
            {zoomed ? 'Vừa khung' : 'Phóng to'}
          </ZButton>
        </>
      }
    >
      <div className='bg-z-sunken h-[62dvh] overflow-auto rounded-xl'>
        {/* A quarter turn swaps the sides, so the image takes the frame's height as its width */}
        <div className={cn('relative [container-type:size]', zoomed ? 'size-[200%]' : 'size-full')}>
          {/* oxlint-disable-next-line nextjs/no-img-element */}
          <img
            src={url}
            alt={label}
            style={{ rotate: `${turn}deg` }}
            className={cn(
              'absolute top-1/2 left-1/2 max-w-none -translate-x-1/2 -translate-y-1/2 object-contain',
              sideways ? 'h-[100cqw] w-[100cqh]' : 'h-[100cqh] w-[100cqw]'
            )}
          />
        </div>
      </div>
    </ZModal>
  );
}
