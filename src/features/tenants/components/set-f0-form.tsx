'use client';

import * as React from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { tenantKeys } from '@/features/tenants/api/queries';
import { walletKeys } from '@/features/wallet/api/queries';
import { Icons } from '@/components/icons';
import {
  ZButton,
  ZCard,
  ZCardBody,
  ZCardHeader,
  zFieldClass
} from '@/components/zentrix/primitives';
import { cn } from '@/lib/utils';
import {
  DEFAULT_F0_RATE,
  DEFAULT_F0_TENANT_ID,
  DEFAULT_F0_TENANT_USER_ID,
  MAX_F0_RATE,
  MIN_F0_RATE
} from '../constants';

const FIELD_CLASS = cn(zFieldClass, 'h-10 text-xs font-mono');
const LABEL_CLASS = 'text-xs font-semibold text-z-muted uppercase';

interface FieldProps extends React.InputHTMLAttributes<HTMLInputElement> {
  id: string;
  label: string;
}

function Field({ id, label, ...inputProps }: FieldProps) {
  return (
    <div className='space-y-1.5'>
      <label htmlFor={id} className={LABEL_CLASS}>
        {label}
      </label>
      <input id={id} required className={FIELD_CLASS} {...inputProps} />
    </div>
  );
}

async function postSetF0(payload: {
  tenant_id: string;
  tenant_user_id: string;
  rate: number;
}): Promise<void> {
  const res = await fetch('/api/broker/tenants/set-f0', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  if (res.ok) return;
  const json = await res.json().catch(() => null);
  throw new Error(json?.error?.message || json?.message || 'Lỗi khi gán F0 Master');
}

export function SetF0Form({
  tenantId: initialTenantId = DEFAULT_F0_TENANT_ID
}: {
  tenantId?: string;
}) {
  const [tenantId, setTenantId] = React.useState(initialTenantId);
  const [tenantUserId, setTenantUserId] = React.useState(DEFAULT_F0_TENANT_USER_ID);
  const [rate, setRate] = React.useState(DEFAULT_F0_RATE);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const queryClient = useQueryClient();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const rateValue = Number.parseFloat(rate);
    if (!tenantId.trim() || !tenantUserId.trim()) {
      toast.error('Vui lòng nhập đầy đủ Tenant ID và Tenant User ID');
      return;
    }
    if (!Number.isFinite(rateValue) || rateValue < MIN_F0_RATE || rateValue > MAX_F0_RATE) {
      toast.error(`Tỷ lệ hoa hồng phải trong khoảng ${MIN_F0_RATE} - ${MAX_F0_RATE}`);
      return;
    }

    setIsSubmitting(true);
    try {
      await postSetF0({
        tenant_id: tenantId.trim(),
        tenant_user_id: tenantUserId.trim(),
        rate: rateValue
      });
      // New F0 changes the tree root, so drop every cached tree
      void queryClient.invalidateQueries({ queryKey: walletKeys.trees() });
      // The tenant's F0 and setup gaps change too
      void queryClient.invalidateQueries({ queryKey: tenantKeys.all });
      toast.success(
        `Thành công! Đã gán tài khoản ${tenantUserId} làm F0 Master cho sàn với tỷ lệ ${rateValue}`
      );
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Lỗi kết nối tới Gateway');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <ZCard>
      <ZCardHeader
        title={
          <div className='flex items-center gap-2'>
            <Icons.shieldCheck className='size-4 text-z-primary' />
            <span>Cấu Hình F0 Master Cho Sàn</span>
          </div>
        }
        className='pb-2'
      />
      <ZCardBody className='pt-2'>
        <form onSubmit={handleSubmit} className='space-y-4'>
          <div className='grid grid-cols-1 sm:grid-cols-3 gap-4'>
            <Field
              id='tenant-id-input'
              label='Tenant ID'
              type='text'
              value={tenantId}
              onChange={(e) => setTenantId(e.target.value)}
              placeholder='UUID của Tenant'
            />
            <Field
              id='f0-user-id-input'
              label='F0 Tenant User ID'
              type='text'
              value={tenantUserId}
              onChange={(e) => setTenantUserId(e.target.value)}
              placeholder='ID tài khoản gốc'
            />
            <Field
              id='rate-input'
              label={`Tỷ Lệ Hoa Hồng (${MIN_F0_RATE} - ${MAX_F0_RATE})`}
              type='number'
              step='0.01'
              min={MIN_F0_RATE}
              max={MAX_F0_RATE}
              value={rate}
              onChange={(e) => setRate(e.target.value)}
            />
          </div>

          <div className='pt-2 flex justify-end'>
            <ZButton type='submit' variant='primary' disabled={isSubmitting} className='gap-2'>
              {isSubmitting ? (
                <Icons.spinner className='size-3.5 animate-spin' />
              ) : (
                <Icons.shieldCheck className='size-3.5' />
              )}
              <span>Xác Nhận Thiết Lập F0 Master</span>
            </ZButton>
          </div>
        </form>
      </ZCardBody>
    </ZCard>
  );
}
