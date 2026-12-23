'use client';

import * as React from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import { LoadErrorCard } from '@/components/zentrix/load-error';
import { ZCard, ZGrid, ZPill } from '@/components/zentrix/primitives';
import { ZConfirm } from '@/components/zentrix/z-confirm';
import { cn } from '@/lib/utils';
import { useEmailTemplates } from '../api/queries';
import type { EmailTemplateDto } from '../api/types';
import { TemplateEditor } from './template-editor';

interface TemplateListProps {
  templates: EmailTemplateDto[];
  selected: string;
  onSelect: (key: string) => void;
}

function TemplateList({ templates, selected, onSelect }: TemplateListProps) {
  return (
    <ZCard span={3} aria-label='Các loại email' className='self-start p-2'>
      {templates.map((t) => (
        <button
          key={t.key}
          type='button'
          aria-pressed={t.key === selected}
          onClick={() => onSelect(t.key)}
          className={cn(
            'text-z-fg w-full cursor-pointer rounded-xl border-0 bg-transparent px-3.5 py-3 text-left',
            t.key === selected ? 'bg-z-surface2' : 'hover:bg-z-hover'
          )}
        >
          <span className='flex items-center justify-between gap-2 text-[13px] font-semibold'>
            {t.name}
            {!t.enabled && <ZPill className='h-5 text-[11px]'>Đang tắt</ZPill>}
            {t.enabled && t.customized && (
              <ZPill tone='pri' className='h-5 text-[11px]'>
                Đã sửa
              </ZPill>
            )}
          </span>
          <span className='text-z-muted mt-0.5 block text-[12px]'>{t.description}</span>
        </button>
      ))}
    </ZCard>
  );
}

export function TemplatesPanel() {
  const query = useEmailTemplates();
  const templates = query.data ?? [];
  const [picked, setPicked] = React.useState<string>();
  const [dirty, setDirty] = React.useState(false);
  // Email waiting for the admin to give up unsaved text
  const [leavingTo, setLeavingTo] = React.useState<string>();
  const current = templates.find((t) => t.key === picked) ?? templates[0];

  if (query.isLoading) return <Skeleton className='h-96 w-full rounded-[20px]' />;
  if (!current) return <LoadErrorCard title='Không tải được mẫu email' query={query} />;

  const select = (key: string) => {
    if (key === current.key) return;
    if (dirty) setLeavingTo(key);
    else setPicked(key);
  };

  return (
    <ZGrid>
      <TemplateList templates={templates} selected={current.key} onSelect={select} />
      <TemplateEditor key={current.key} template={current} onDirtyChange={setDirty} />
      <ZConfirm
        open={!!leavingTo}
        onOpenChange={(open) => !open && setLeavingTo(undefined)}
        title='Bỏ thay đổi chưa lưu?'
        description={`Nội dung bạn vừa sửa ở “${current.name}” chưa được lưu và sẽ mất.`}
        confirmLabel='Bỏ thay đổi'
        onConfirm={() => {
          setPicked(leavingTo);
          setDirty(false);
          setLeavingTo(undefined);
        }}
      />
    </ZGrid>
  );
}
