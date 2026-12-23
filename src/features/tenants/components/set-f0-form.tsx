'use client';

import * as React from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Icons } from '@/components/icons';
import {
  ZButton,
  ZCard,
  ZCardBody,
  ZCardHeader,
  zFieldClass
} from '@/components/zentrix/primitives';
import { walletKeys } from '@/features/wallet/api/queries';
import { walletService } from '@/features/wallet/api/service';
import { cn } from '@/lib/utils';
import { apiErrorMessage } from '@/lib/api-error';
import { useF0Candidates } from '../api/f0-candidates';
import { tenantKeys } from '../api/queries';
import { REFERRAL_CODE_MAX, REFERRAL_CODE_RE } from '../constants';
import { f0ErrorText } from '../utils/f0-error';
import { PanelError } from './detail/panel-error';

const FIELD_CLASS = cn(zFieldClass, 'h-10 text-xs');
const LABEL_CLASS = 'text-xs font-semibold text-z-muted uppercase';
const EMPTY_TEXT =
  'Chưa có thành viên nào gán được. Người làm F0 cần đăng nhập Zentrix qua sàn ít nhất một lần và chưa nhập mã giới thiệu.';

export function SetF0Form({ tenantId }: { tenantId: string }) {
  const [userId, setUserId] = React.useState('');
  const [referralCode, setReferralCode] = React.useState('');
  const queryClient = useQueryClient();
  const candidates = useF0Candidates(tenantId);
  const createF0 = useMutation({
    mutationFn: walletService.createF0.bind(walletService)
  });

  const code = referralCode.trim();
  const selected = candidates.data?.find((c) => String(c.userId) === userId);
  const isEmpty = candidates.data?.length === 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected || !REFERRAL_CODE_RE.test(code)) return;
    try {
      await createF0.mutateAsync({
        tenantId,
        userId: selected.userId,
        referralCode: code
      });
      toast.success(`Đã gán ${selected.name} làm F0 với mã ${code}`);
      // New F0 changes the tree root, the tenant's F0 and its setup gaps
      void queryClient.invalidateQueries({ queryKey: walletKeys.trees() });
      void queryClient.invalidateQueries({ queryKey: tenantKeys.all });
    } catch (err: unknown) {
      toast.error(f0ErrorText(err));
    }
  };

  return (
    <ZCard>
      <ZCardHeader
        title={
          <div className='flex items-center gap-2'>
            <Icons.shieldCheck className='text-z-primary size-4' />
            <span>Gán tổng đại lý F0</span>
          </div>
        }
        className='pb-2'
      />
      <ZCardBody className='pt-2'>
        {candidates.error ? (
          <PanelError
            title='Không tải được danh sách thành viên'
            detail={apiErrorMessage(candidates.error, 'Có lỗi khi tải dữ liệu')}
            onRetry={() => candidates.refetch()}
            retrying={candidates.isFetching}
          />
        ) : (
          <form onSubmit={handleSubmit} className='space-y-4'>
            <div className='grid grid-cols-1 gap-4 sm:grid-cols-2'>
              <div className='space-y-1.5'>
                <label htmlFor='f0-member' className={LABEL_CLASS}>
                  Thành viên
                </label>
                <select
                  id='f0-member'
                  required
                  value={userId}
                  onChange={(e) => setUserId(e.target.value)}
                  disabled={candidates.isPending || isEmpty}
                  className={FIELD_CLASS}
                >
                  <option value=''>
                    {candidates.isPending ? 'Đang tải…' : 'Chọn thành viên làm F0'}
                  </option>
                  {candidates.data?.map((c) => (
                    <option key={c.tenantUserId} value={c.userId}>
                      {c.name} · {c.email}
                    </option>
                  ))}
                </select>
              </div>
              <div className='space-y-1.5'>
                <label htmlFor='f0-referral-code' className={LABEL_CLASS}>
                  Mã giới thiệu
                </label>
                <input
                  id='f0-referral-code'
                  required
                  autoComplete='off'
                  maxLength={REFERRAL_CODE_MAX}
                  value={referralCode}
                  onChange={(e) => setReferralCode(e.target.value.toUpperCase())}
                  placeholder='MINH888'
                  aria-invalid={code.length > 0 && !REFERRAL_CODE_RE.test(code)}
                  className={cn(FIELD_CLASS, 'font-mono')}
                />
              </div>
            </div>
            <p className='text-z-muted m-0 text-[12px]'>
              {isEmpty
                ? EMPTY_TEXT
                : 'Mã gồm 3–20 ký tự A–Z, 0–9 hoặc dấu gạch ngang. F0 không đổi được sau khi đã có cây.'}
            </p>
            <div className='flex justify-end'>
              <ZButton
                type='submit'
                variant='primary'
                disabled={!selected || !REFERRAL_CODE_RE.test(code) || createF0.isPending}
                className='gap-2'
              >
                {createF0.isPending ? (
                  <Icons.spinner className='size-3.5 animate-spin' />
                ) : (
                  <Icons.shieldCheck className='size-3.5' />
                )}
                <span>Gán F0</span>
              </ZButton>
            </div>
          </form>
        )}
      </ZCardBody>
    </ZCard>
  );
}
