import { ZCard, ZCardBody, ZCardHeader, ZTenantMark } from '@/components/zentrix/primitives';
import type { TenantDto } from '@/features/tenants/api/types';
import { cn } from '@/lib/utils';
import { TemplateValues } from '../api/types';
import { MONO_VARIABLES } from '../constants';
import { fillSegments, fillTemplate, placeholder, toParagraphs } from '../utils/render-template';

interface TemplatePreviewProps {
  subject: string;
  body: string;
  values: TemplateValues;
  tenant?: TenantDto;
  highlightVariable?: string;
  className?: string;
}

// Substituted text with addresses/hashes in monospace
function Filled({ text, values }: { text: string; values: TemplateValues }) {
  return fillSegments(text, values).map((s, i) => (
    <span key={i} className={cn(s.variable && MONO_VARIABLES.has(s.variable) && 'font-mono')}>
      {s.text}
    </span>
  ));
}

// Email clients render on white, so the preview stays light in both themes (palette, not tokens)
export function TemplatePreview({
  subject,
  body,
  values,
  tenant,
  highlightVariable,
  className
}: TemplatePreviewProps) {
  const highlight = highlightVariable ? placeholder(highlightVariable) : null;

  return (
    <ZCard aria-label='Xem trước' className={className}>
      <ZCardHeader
        title='Xem trước'
        action={<span className='text-z-muted text-[11px]'>với dữ liệu mẫu</span>}
      />
      <ZCardBody>
        <div className='rounded-2xl border border-zinc-200 bg-white p-[22px] text-[13px] leading-[1.6] text-zinc-800'>
          {tenant && (
            <div className='mb-3.5 flex items-center gap-2'>
              <ZTenantMark
                initial={tenant.initial}
                tone={tenant.markTone}
                className='size-[26px] text-[12px]'
              />
              <b>{tenant.name} × Zentrix</b>
            </div>
          )}
          <div className='text-[15px] font-bold break-words text-zinc-950'>
            {fillTemplate(subject, values)}
          </div>
          {toParagraphs(body).map((p, i) =>
            p === highlight ? (
              <div
                key={i}
                className='my-3.5 rounded-xl bg-zinc-100 p-3.5 text-center text-2xl font-extrabold tracking-[0.3em]'
              >
                {fillTemplate(p, values)}
              </div>
            ) : (
              <p
                key={i}
                className='my-2.5 break-words whitespace-pre-line last:mb-0 last:text-[12px] last:text-zinc-500'
              >
                <Filled text={p} values={values} />
              </p>
            )
          )}
        </div>
      </ZCardBody>
    </ZCard>
  );
}
