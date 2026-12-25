'use client';

import * as React from 'react';
import { toast } from 'sonner';
import { Icons } from '@/components/icons';
import { ZButton, ZKv, zText } from '@/components/zentrix/primitives';
import { ZSelect } from '@/components/zentrix/z-select';
import type { TenantDto } from '@/features/tenants/api/types';
import { ZModal } from '@/features/withdrawals/components/z-modal';
import { formatDecimal } from '@/lib/decimal';
import { useSubmitStatement } from '../api/submission-queries';
import { STATEMENT_FILE_ACCEPT, STATEMENT_FILE_NOTE } from '../constants';
import { brokerCodeOf } from '../lib/broker-code';
import { submitErrorText } from '../lib/error-text';
import { formatStatementDate } from '../lib/format';
import { parseStatementFile, type StatementFile } from '../lib/statement-file';
import { FilePicker } from './file-picker';

interface SubmitStatementDialogProps {
  tenants: TenantDto[];
  defaultTenantId?: string;
  onClose: () => void;
}

interface Picked {
  name: string;
  // Null when the file is not a statement
  content: StatementFile | null;
}

function FileSummary({ content }: { content: StatementFile | null }) {
  if (!content) {
    return (
      <p role='alert' className='text-z-down-text m-0 text-[12px]'>
        File này không phải sao kê hợp lệ. Hãy chọn file JSON có ngày sao kê và phần tổng.
      </p>
    );
  }
  return (
    <div className='text-[12px]'>
      <ZKv label='Ngày sao kê' value={formatStatementDate(content.date)} />
      <ZKv label='Lệnh' value={`${content.tradeCount} · ${formatDecimal(content.rebateUsd)} USD`} />
      <ZKv
        label='Thu hồi'
        value={`${content.clawbackCount} · ${formatDecimal(content.clawbackUsd)} USD`}
      />
    </div>
  );
}

// A broker's own account sends a statement; nothing is credited until a super admin approves it
export function SubmitStatementDialog(props: SubmitStatementDialogProps) {
  const { tenants, defaultTenantId, onClose } = props;
  const submit = useSubmitStatement();
  const [tenantId, setTenantId] = React.useState(defaultTenantId ?? tenants[0]?.id ?? '');
  const [picked, setPicked] = React.useState<Picked | null>(null);
  const tenant = tenants.find((t) => t.id === tenantId);
  const content = picked?.content;

  const pick = async (file: File | null) =>
    setPicked(file && { name: file.name, content: parseStatementFile(await file.text()) });

  const send = async () => {
    if (!tenant || !picked || !content) return;
    try {
      await submit.mutateAsync({
        brokerCode: brokerCodeOf(tenant),
        fileName: picked.name,
        statement: content.text
      });
      toast.success(`Đã gửi sao kê ${formatStatementDate(content.date)}, đang chờ Zentrix duyệt`);
      onClose();
    } catch (err) {
      toast.error(submitErrorText(err));
    }
  };

  return (
    <ZModal
      open
      onOpenChange={(open) => !open && !submit.isPending && onClose()}
      tone='pri'
      icon={<Icons.upload className='size-4' />}
      title='Gửi sao kê'
      subtitle={STATEMENT_FILE_NOTE}
      footer={
        <>
          <ZButton onClick={onClose} disabled={submit.isPending}>
            Huỷ
          </ZButton>
          <ZButton
            variant='primary'
            disabled={!tenant || !content || submit.isPending}
            onClick={() => void send()}
          >
            {submit.isPending && <Icons.spinner className='size-4 animate-spin' />}
            Gửi để duyệt
          </ZButton>
        </>
      }
    >
      {tenants.length > 1 && (
        <div>
          <label htmlFor='submit-tenant' className={zText.label}>
            Sàn
          </label>
          <ZSelect
            id='submit-tenant'
            value={tenantId}
            onValueChange={setTenantId}
            options={tenants.map((t) => ({ value: t.id, label: t.name }))}
            className='data-[size=default]:h-11'
          />
        </div>
      )}
      <FilePicker
        label='File sao kê (JSON)'
        accept={STATEMENT_FILE_ACCEPT}
        fileName={picked?.name}
        onPick={(file) => void pick(file)}
      />
      {picked && <FileSummary content={picked.content} />}
    </ZModal>
  );
}
