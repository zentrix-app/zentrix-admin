'use client';

import * as React from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import { LoadError } from '@/components/zentrix/load-error';
import { useKycDocument } from '../api/queries';
import type { KycDocumentKind, KycProfileDto, KycSubmission } from '../api/types';
import { DOCUMENT_LABEL } from '../constants';
import { DocumentViewer } from './document-viewer';

interface DocumentTileProps {
  submission: KycSubmission;
  kind: KycDocumentKind;
}

function DocumentTile({ submission, kind }: DocumentTileProps) {
  const query = useKycDocument(submission, kind);
  const url = query.data;
  const [open, setOpen] = React.useState(false);
  const label = DOCUMENT_LABEL[kind];
  return (
    <figure className='m-0 min-w-0'>
      <figcaption className='text-z-muted mb-1.5 text-[12px]'>{label}</figcaption>
      {query.error ? (
        <LoadError title='Không tải được ảnh' query={query} />
      ) : url ? (
        <button
          type='button'
          onClick={() => setOpen(true)}
          aria-label={`Phóng to ${label.toLowerCase()}`}
          className='border-z-line bg-z-sunken focus-visible:outline-z-primary block h-36 w-full cursor-zoom-in overflow-hidden rounded-xl border focus-visible:outline-2'
        >
          {/* next/image would store the paper in its optimizer cache */}
          {/* oxlint-disable-next-line nextjs/no-img-element */}
          <img src={url} alt={label} className='size-full object-contain' />
        </button>
      ) : (
        <Skeleton className='h-36 w-full rounded-xl' />
      )}
      {open && url && <DocumentViewer label={label} url={url} onClose={() => setOpen(false)} />}
    </figure>
  );
}

export function KycDocuments({ profile }: { profile: KycProfileDto }) {
  const kinds = profile.documents;
  return (
    <section aria-label='Ảnh giấy tờ' className='flex flex-col gap-2.5'>
      <h3 className='m-0 text-[13px] font-semibold'>Ảnh giấy tờ</h3>
      {kinds.length ? (
        <div className='grid gap-3 sm:grid-cols-2'>
          {kinds.map((kind) => (
            <DocumentTile key={kind} submission={profile} kind={kind} />
          ))}
        </div>
      ) : (
        <p className='text-z-muted m-0 text-[13px]'>Hồ sơ không có ảnh nào.</p>
      )}
    </section>
  );
}
