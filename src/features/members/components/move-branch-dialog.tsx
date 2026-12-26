'use client';

import * as React from 'react';
import { useStore } from '@tanstack/react-form';
import { toast } from 'sonner';
import { Icons } from '@/components/icons';
import { useAppForm } from '@/components/ui/tanstack-form';
import { LoadError } from '@/components/zentrix/load-error';
import { ZButton } from '@/components/zentrix/primitives';
import type { TenantDto } from '@/features/tenants/api/types';
import { useWalletTree } from '@/features/wallet/api/queries';
import { ReasonField, reasonValid } from '@/features/wallet/components/reason-field';
import { SettleDialogShell } from '@/features/withdrawals/components/settle-dialog-shell';
import { ChecklistItem } from '@/features/withdrawals/components/settle-fields';
import { useMoveBranch, useTenantF1s } from '../api/queries';
import { MemberStatus } from '../api/types';
import { memberErrorText } from '../lib/member-error';
import { MemberSelect } from './member-select';
import { MoveBranchSummary } from './move-branch-summary';

interface MoveBranchDialogProps {
  tenants: TenantDto[];
  tenantId?: string;
  onClose: () => void;
}

export function MoveBranchDialog({ tenants, tenantId, onClose }: MoveBranchDialogProps) {
  const move = useMoveBranch();
  const form = useAppForm({
    defaultValues: {
      tenantId: tenantId ?? (tenants.length === 1 ? tenants[0].id : ''),
      fromF1Id: '',
      toF1Id: '',
      reason: '',
      // The branch and size the admin ticked; choosing another one unticks the box
      confirmed: ''
    },
    onSubmit: async ({ value }) => {
      try {
        const { moved } = await move.mutateAsync({
          tenantId: value.tenantId,
          fromF1Id: value.fromF1Id,
          toF1Id: value.toF1Id,
          reason: value.reason.trim()
        });
        toast.success(`Đã chuyển ${moved} F2 sang ${to?.name}`);
        onClose();
      } catch (err) {
        toast.error(memberErrorText(err, 'Chưa chuyển được nhánh'));
      }
    }
  });
  const values = useStore(form.store, (s) => s.values);
  const f1s = useTenantF1s(values.tenantId);
  const from = f1s.data?.find((m) => m.id === values.fromF1Id);
  const to = f1s.data?.find((m) => m.id === values.toF1Id);
  // Either field leaves out the F1 picked in the other one
  const f1Options = (excludeId: string) =>
    (f1s.data ?? [])
      .filter((m) => m.id !== excludeId)
      .map((m) => ({
        value: m.id,
        label: `${m.name} · ${m.email}${m.status === MemberStatus.SUSPENDED ? ' (tạm ngưng)' : ''}`
      }));
  // Everybody below an F1 is an F2, so the live tree gives the exact number that moves
  const tree = useWalletTree(values.tenantId, from?.id);
  const count = tree.isFetching ? undefined : tree.data?.downlines.length;
  const summaryKey = from && to && count ? `${from.id}:${to.id}:${count}` : '';
  const ready =
    !!summaryKey &&
    values.confirmed === summaryKey &&
    reasonValid(values.reason) &&
    !move.isPending;

  return (
    <SettleDialogShell
      open
      onOpenChange={(open) => !open && !move.isPending && onClose()}
      tone='down'
      icon={<Icons.zNetwork className='size-4' />}
      title='Chuyển nhánh sang F1 khác'
      subtitle='Mọi F2 của F1 được chọn sẽ chuyển cùng lúc'
      actions={
        <>
          <ZButton onClick={onClose} disabled={move.isPending}>
            Huỷ
          </ZButton>
          <ZButton variant='primary' disabled={!ready} onClick={() => form.handleSubmit()}>
            {move.isPending && <Icons.spinner className='size-4 animate-spin' />}
            {summaryKey ? `Chuyển ${count} F2` : 'Chuyển nhánh'}
          </ZButton>
        </>
      }
    >
      <fieldset disabled={move.isPending} className='m-0 grid gap-4 border-0 p-0'>
        {!tenantId && (
          <form.Field
            name='tenantId'
            listeners={{
              onChange: () => {
                form.setFieldValue('fromF1Id', '');
                form.setFieldValue('toF1Id', '');
              }
            }}
          >
            {(field) => (
              <MemberSelect
                id='move-tenant'
                label='Sàn'
                placeholder='Chọn sàn'
                value={field.state.value}
                onChange={field.handleChange}
                options={tenants.map((t) => ({ value: t.id, label: t.name }))}
              />
            )}
          </form.Field>
        )}
        {f1s.error ? (
          <LoadError title='Không tải được danh sách F1' query={f1s} />
        ) : (
          <div className='grid gap-4 sm:grid-cols-2'>
            <form.Field name='fromF1Id'>
              {(field) => (
                <MemberSelect
                  id='move-from'
                  label='Chuyển từ F1'
                  placeholder={f1s.isFetching ? 'Đang tải…' : 'Chọn F1 đang giữ nhánh'}
                  value={field.state.value}
                  onChange={field.handleChange}
                  options={f1Options(values.toF1Id)}
                />
              )}
            </form.Field>
            <form.Field name='toF1Id'>
              {(field) => (
                <MemberSelect
                  id='move-to'
                  label='Sang F1'
                  placeholder={f1s.isFetching ? 'Đang tải…' : 'Chọn F1 nhận nhánh'}
                  value={field.state.value}
                  onChange={field.handleChange}
                  options={f1Options(values.fromF1Id)}
                />
              )}
            </form.Field>
          </div>
        )}
        <form.Field name='reason'>
          {(field) => (
            <ReasonField
              id='move-reason'
              value={field.state.value}
              onChange={field.handleChange}
              onBlur={field.handleBlur}
            />
          )}
        </form.Field>
      </fieldset>
      {tree.error ? (
        <LoadError title='Không đếm được số F2 của nhánh này' query={tree} />
      ) : (
        <MoveBranchSummary from={from} to={to} count={count} />
      )}
      {summaryKey && (
        <form.Field name='confirmed'>
          {(field) => (
            <ChecklistItem
              checked={field.state.value === summaryKey}
              onChange={(checked) => field.handleChange(checked ? summaryKey : '')}
            >
              Tôi hiểu {count} F2 sẽ chuyển sang {to?.name} và chỉ lệnh đóng sau lúc chuyển mới bị
              ảnh hưởng
            </ChecklistItem>
          )}
        </form.Field>
      )}
    </SettleDialogShell>
  );
}
