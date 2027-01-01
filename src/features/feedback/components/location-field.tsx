import { Icons } from '@/components/icons';
import { ZButton } from '@/components/zentrix/primitives';
import type { PageLocation, PickedElement } from '../api/types';
import { ELEMENT_TYPE_LABEL } from '../constants';

interface LocationFieldProps {
  page: PageLocation;
  element?: PickedElement;
  disabled: boolean;
  onPick: () => void;
  onClear: () => void;
}

// Which page the feedback is about, and optionally one element on it
export function LocationField({ page, element, disabled, onPick, onClear }: LocationFieldProps) {
  return (
    <div className='border-z-line flex flex-wrap items-center gap-x-3 gap-y-2 rounded-xl border px-3.5 py-2.5 text-[13px]'>
      <div className='min-w-0 flex-[1_1_160px]'>
        <div className='truncate'>Trang: {page.title}</div>
        <div className='text-z-muted text-[12px]' aria-live='polite'>
          {element
            ? `Đã chọn: ${ELEMENT_TYPE_LABEL[element.type]}`
            : 'Chưa chọn vị trí (không bắt buộc)'}
        </div>
      </div>
      <div className='flex gap-2'>
        {element && (
          <ZButton size='sm' variant='ghost' disabled={disabled} onClick={onClear}>
            Bỏ chọn
          </ZButton>
        )}
        <ZButton size='sm' disabled={disabled} onClick={onPick}>
          <Icons.crosshair aria-hidden='true' /> {element ? 'Chọn lại' : 'Chọn vị trí'}
        </ZButton>
      </div>
    </div>
  );
}
