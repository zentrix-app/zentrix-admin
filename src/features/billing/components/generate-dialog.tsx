'use client';

import * as React from 'react';
import { toast } from 'sonner';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog';
import { ZButton, ZKv, zText } from '@/components/zentrix/primitives';
import { ZSelect } from '@/components/zentrix/z-select';
import { apiErrorMessage } from '@/lib/api-error';
import { monthLabel, reportMonth, shiftMonth } from '@/lib/report-day';
import { useGenerateInvoices } from '../api/queries';
import type { GenerateResultDto } from '../api/types';
import { GENERATE_MONTHS } from '../constants';

const monthText = (month: string): string => `Tháng ${monthLabel(month).slice(1)}`;

function Result({
  result,
  tenantName
}: {
  result: GenerateResultDto;
  tenantName: (code: string) => string;
}) {
  return (
    <div className='text-[13px]' role='status'>
      <ZKv label='Hoá đơn nháp vừa tạo' value={result.createdCount} />
      <ZKv label='Sàn đã có hoá đơn tháng này' value={result.existingCount} />
      <ZKv label='Sàn không có gì để thu' value={result.skippedCodes.length} />
      {result.skippedCodes.length > 0 && (
        <p className='text-z-muted mt-2 mb-0 text-[12px]'>
          Không có gì để thu: {result.skippedCodes.map(tenantName).join(', ')}
        </p>
      )}
    </div>
  );
}

interface GenerateDialogProps {
  tenantName: (code: string) => string;
  onClose: () => void;
}

// Drafts one invoice per paying tenant for an ended month; mount it only while open
export function GenerateDialog({ tenantName, onClose }: GenerateDialogProps) {
  const generate = useGenerateInvoices();
  const current = reportMonth();
  const options = Array.from({ length: GENERATE_MONTHS }, (_, i) => {
    const month = shiftMonth(current, -1 - i);
    return { value: month, label: monthText(month) };
  });
  const [month, setMonth] = React.useState(options[0].value);
  const result = generate.data;

  const run = async () => {
    try {
      await generate.mutateAsync(month);
    } catch (err) {
      toast.error(apiErrorMessage(err, `Chưa tạo được hoá đơn ${monthText(month).toLowerCase()}`));
    }
  };

  return (
    <Dialog open onOpenChange={(open) => !open && !generate.isPending && onClose()}>
      <DialogContent className='bg-z-surface border-z-card-line text-z-fg shadow-z-pop gap-5 rounded-[20px] p-6 sm:max-w-[460px] max-[520px]:p-5'>
        <DialogHeader>
          <DialogTitle className='text-[17px] font-bold'>
            {result ? `Hoá đơn ${monthText(result.month).toLowerCase()}` : 'Tạo hoá đơn theo tháng'}
          </DialogTitle>
          <DialogDescription className='text-z-muted text-[12px]'>
            Mỗi sàn có gói trả phí trong tháng nhận một hoá đơn nháp gồm phí gói và chia sẻ doanh
            thu. Chạy lại không tạo trùng.
          </DialogDescription>
        </DialogHeader>
        {result ? (
          <Result result={result} tenantName={tenantName} />
        ) : (
          <div>
            <label htmlFor='generate-month' className={zText.label}>
              Tháng đã kết thúc
            </label>
            <ZSelect id='generate-month' value={month} onValueChange={setMonth} options={options} />
          </div>
        )}
        <DialogFooter className='gap-2'>
          {result ? (
            <ZButton variant='primary' onClick={onClose}>
              Xong
            </ZButton>
          ) : (
            <>
              <ZButton onClick={onClose} disabled={generate.isPending}>
                Để sau
              </ZButton>
              <ZButton variant='primary' onClick={() => void run()} disabled={generate.isPending}>
                {generate.isPending ? 'Đang tạo…' : 'Tạo hoá đơn nháp'}
              </ZButton>
            </>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
