'use client';

import { toast } from 'sonner';
import { Icons } from '@/components/icons';
import { useAppForm } from '@/components/ui/tanstack-form';
import { ZButton, zFieldClass, zText } from '@/components/zentrix/primitives';
import type { TenantDto } from '@/features/tenants/api/types';
import { ZSelect } from '@/components/zentrix/z-select';
import { cn } from '@/lib/utils';
import { ZModal } from '@/features/withdrawals/components/z-modal';
import { useUploadStatement } from '../api/queries';
import { CSV_ACCEPT, CSV_COLUMNS_NOTE } from '../constants';
import type { UploadReportResult } from '../types';

interface UploadStatementDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  tenants: TenantDto[];
  defaultTenantId?: string;
}

const LABEL = zText.label;

function toastResult(result: UploadReportResult) {
  const summary = `Đã nhận ${result.accepted} dòng, từ chối ${result.rejected} dòng`;
  const first = result.errors?.[0];
  if (result.rejected > 0)
    toast.warning(summary, {
      description: first && `${first.kind} · ${first.ref}: ${first.reason}`
    });
  else toast.success(summary);
}

export function UploadStatementDialog({
  open,
  onOpenChange,
  tenants,
  defaultTenantId
}: UploadStatementDialogProps) {
  const upload = useUploadStatement();
  const form = useAppForm({
    defaultValues: { tenantId: defaultTenantId ?? tenants[0]?.id ?? '', file: null as File | null },
    onSubmit: async ({ value }) => {
      if (!value.file) return;
      try {
        toastResult(await upload.mutateAsync({ tenantId: value.tenantId, file: value.file }));
        form.reset();
        onOpenChange(false);
      } catch (err) {
        toast.error(err instanceof Error ? err.message : 'Tải sao kê thất bại');
      }
    }
  });

  const handleOpenChange = (next: boolean) => {
    if (upload.isPending) return;
    if (!next) form.reset();
    onOpenChange(next);
  };

  return (
    <ZModal
      open={open}
      onOpenChange={handleOpenChange}
      tone='pri'
      icon={<Icons.upload className='size-4' />}
      title='Tải sao kê lên'
      subtitle={CSV_COLUMNS_NOTE}
      footer={
        <>
          <ZButton onClick={() => handleOpenChange(false)} disabled={upload.isPending}>
            Huỷ
          </ZButton>
          <form.Subscribe selector={(s) => s.values}>
            {(values) => (
              <ZButton
                variant='primary'
                disabled={!values.file || !values.tenantId || upload.isPending}
                onClick={() => form.handleSubmit()}
              >
                {upload.isPending && <Icons.spinner className='size-4 animate-spin' />}
                Tải lên
              </ZButton>
            )}
          </form.Subscribe>
        </>
      }
    >
      <form.Field name='tenantId'>
        {(field) => (
          <div>
            <label htmlFor='upload-tenant' className={LABEL}>
              Sàn
            </label>
            <ZSelect
              id='upload-tenant'
              value={field.state.value}
              onValueChange={field.handleChange}
              options={tenants.map((t) => ({ value: t.id, label: t.name }))}
              className='data-[size=default]:h-11'
            />
          </div>
        )}
      </form.Field>
      <form.Field name='file'>
        {(field) => (
          <div>
            <span className={LABEL}>File CSV</span>
            {/* Native input stays hidden; the styled label opens the picker */}
            <label
              className={cn(
                zFieldClass,
                'has-focus-visible:ring-z-primary flex cursor-pointer items-center gap-3 has-focus-visible:ring-2'
              )}
            >
              <input
                type='file'
                aria-label='File CSV'
                accept={CSV_ACCEPT}
                onChange={(e) => field.handleChange(e.target.files?.[0] ?? null)}
                className='sr-only'
              />
              <Icons.upload className='text-z-muted size-4 shrink-0' />
              <span
                className={cn(
                  'min-w-0 flex-1 truncate text-[14px]',
                  !field.state.value && 'text-z-muted'
                )}
              >
                {field.state.value?.name ?? 'Chưa chọn file'}
              </span>
              <span className='text-z-primary-text shrink-0 text-[13px] font-semibold'>
                {field.state.value ? 'Đổi file' : 'Chọn file'}
              </span>
            </label>
          </div>
        )}
      </form.Field>
    </ZModal>
  );
}
