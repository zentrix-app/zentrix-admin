'use client';

import { Icons } from '@/components/icons';
import { ZCard, ZIconTile, ZPill } from '@/components/zentrix/primitives';
import { cn } from '@/lib/utils';
import { NotificationTemplateDto, NotificationTemplateKey } from '../api/types';

interface TemplateListProps {
  templates: NotificationTemplateDto[];
  selected: NotificationTemplateKey;
  onSelect: (key: NotificationTemplateKey) => void;
  className?: string;
}

export function TemplateList({ templates, selected, onSelect, className }: TemplateListProps) {
  return (
    <ZCard aria-label='Danh sách mẫu' className={className}>
      <ul className='m-0 flex list-none flex-col gap-1 p-3'>
        {templates.map((t) => {
          const active = t.key === selected;
          return (
            <li key={t.key}>
              <button
                type='button'
                aria-pressed={active}
                onClick={() => onSelect(t.key)}
                className={cn(
                  'text-z-fg hover:bg-z-hover flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-3.5 py-3 text-left',
                  active && 'bg-z-primary-soft hover:bg-z-primary-soft'
                )}
              >
                <ZIconTile className='size-[30px] rounded-[9px]'>
                  <Icons.mail className='size-3.5' aria-hidden='true' />
                </ZIconTile>
                <span
                  className={cn('min-w-0 flex-1 text-[13px]', active ? 'font-bold' : 'font-medium')}
                >
                  {t.name}
                </span>
                <ZPill tone={t.enabled ? 'up' : 'neu'} className='h-5 text-[11px]'>
                  {t.enabled ? 'Bật' : 'Tắt'}
                </ZPill>
              </button>
            </li>
          );
        })}
      </ul>
    </ZCard>
  );
}
