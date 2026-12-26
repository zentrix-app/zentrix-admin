'use client';

import { Skeleton } from '@/components/ui/skeleton';
import { ZCard, ZCardHeader } from '@/components/zentrix/primitives';
import { apiErrorMessage } from '@/lib/api-error';
import { cn } from '@/lib/utils';
import { useEmailPreview } from '../api/queries';
import type { EmailContent, EmailTemplateDto } from '../api/types';
import { PREVIEW_DELAY_MS } from '../constants';
import { useDebounced } from '../hooks/use-debounced';

interface TemplatePreviewProps {
  template: EmailTemplateDto;
  content: EmailContent;
}

// Rendered by the server with sample data, so it matches what is sent
export function TemplatePreview({ template, content }: TemplatePreviewProps) {
  const { data, isError, error, isPlaceholderData } = useEmailPreview(
    template.key,
    useDebounced(content, PREVIEW_DELAY_MS)
  );
  return (
    <ZCard span={5} aria-label='Xem trước' className='self-start overflow-hidden'>
      <ZCardHeader
        title='Xem trước với dữ liệu mẫu'
        subtitle={isError ? undefined : data?.subject}
        className='pb-4'
      />
      {isError && (
        <p role='alert' className='text-z-down-text m-0 px-6 pb-6 text-[13px]'>
          {apiErrorMessage(error, 'Chưa xem trước được')}
        </p>
      )}
      {!isError && !data && <Skeleton className='h-[640px] w-full rounded-none' />}
      {!isError && data && (
        // The empty sandbox blocks scripts, forms and navigation
        <iframe
          title={`Xem trước ${template.name}`}
          sandbox=''
          srcDoc={data.html}
          className={cn(
            'h-[720px] w-full border-0 bg-white transition-opacity',
            isPlaceholderData && 'opacity-60'
          )}
        />
      )}
    </ZCard>
  );
}
