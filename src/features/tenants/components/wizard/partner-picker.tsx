'use client';

import type { ReactNode } from 'react';
import { Icons } from '@/components/icons';
import { Skeleton } from '@/components/ui/skeleton';
import { ZButton, ZNote } from '@/components/zentrix/primitives';
import { useBrokerPartners } from '../../api/partners';
import { PartnerOptions } from './partner-options';

const SKELETON_ROWS = 2;
const EMPTY_TEXT = 'Sàn chưa gửi partner nào — nhập thủ công Client ID của F0 bên dưới.';
const ERROR_TEXT = 'Không tải được gợi ý partner từ sàn — vẫn có thể nhập thủ công bên dưới.';

enum PickerState {
  LOADING = 'LOADING',
  ERROR = 'ERROR',
  EMPTY = 'EMPTY',
  READY = 'READY'
}

interface PartnerPickerProps {
  brokerCode?: string;
  name: string;
  value: string;
  onChange: (clientId: string) => void;
  onBlur: () => void;
}

// Real broker partner hints (is_partner) for the F0 step, with manual fallback states
export function PartnerPicker({ brokerCode, ...optionProps }: PartnerPickerProps) {
  const { data, isLoading, isError, refetch, isFetching } = useBrokerPartners(brokerCode);
  const partners = data ?? [];
  const state = isLoading
    ? PickerState.LOADING
    : isError
      ? PickerState.ERROR
      : partners.length
        ? PickerState.READY
        : PickerState.EMPTY;

  const views: Record<PickerState, ReactNode> = {
    [PickerState.LOADING]: (
      <div className='flex flex-col gap-2' aria-busy='true' aria-label='Đang tải gợi ý partner'>
        {Array.from({ length: SKELETON_ROWS }, (_, i) => (
          <Skeleton key={i} variant='card' className='h-[66px]' />
        ))}
      </div>
    ),
    [PickerState.ERROR]: (
      <ZNote role='alert' className='border-z-down/40 items-center'>
        <Icons.alertCircle size={15} className='text-z-down-text shrink-0' aria-hidden='true' />
        <span className='flex-1'>{ERROR_TEXT}</span>
        <ZButton size='sm' variant='ghost' disabled={isFetching} onClick={() => refetch()}>
          <Icons.refresh /> Thử lại
        </ZButton>
      </ZNote>
    ),
    [PickerState.EMPTY]: (
      <ZNote>
        <Icons.zInfo size={15} className='text-z-muted mt-px shrink-0' aria-hidden='true' />
        {EMPTY_TEXT}
      </ZNote>
    ),
    [PickerState.READY]: <PartnerOptions partners={partners} {...optionProps} />
  };

  return views[state];
}
