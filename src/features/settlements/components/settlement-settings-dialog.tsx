'use client';

import { toast } from 'sonner';
import { useAppForm } from '@/components/ui/tanstack-form';
import { FormDialog } from '@/components/zentrix/form-dialog';
import { PlatformFeeLink } from '@/features/platform-fee/components/platform-fee-link';
import { submitFresh } from '@/lib/form-submit';
import { useSetSettlementMode } from '../api/queries';
import type { TenantAutomationDto, TreasuryDto } from '../api/types';
import { SETTLEMENT_MODE_META } from '../constants';
import { settlementErrorText } from '../lib/error-text';
import { settlementModeSchema } from '../lib/schema';
import { BrokerWallets } from './broker-wallets';
import { SettlementModeField } from './settlement-mode-field';
import { TreasurySection } from './treasury-section';

interface SettlementSettingsDialogProps {
  automation: TenantAutomationDto;
  treasury?: TreasuryDto;
  tenantName: string;
  onClose: () => void;
}

// Schedule of one broker and the wallets it pays from; wallets are saved on their own, the button saves the schedule
export function SettlementSettingsDialog(props: SettlementSettingsDialogProps) {
  const { automation, treasury, tenantName, onClose } = props;
  const save = useSetSettlementMode();
  const form = useAppForm({
    defaultValues: { mode: automation.mode },
    validators: { onSubmit: settlementModeSchema },
    onSubmit: async ({ value: { mode } }) => {
      if (mode === automation.mode) return onClose();
      try {
        await save.mutateAsync({ tenantId: automation.tenantId, mode });
        toast.success(`${tenantName}: ${SETTLEMENT_MODE_META[mode].label.toLowerCase()}`);
        onClose();
      } catch (err) {
        toast.error(settlementErrorText(err, 'Chưa đổi được cách đối soát'));
      }
    }
  });

  return (
    <FormDialog
      title={`Cài đặt đối soát ${tenantName}`}
      description='USDT từ ví đã đăng ký của sàn tự ghi vào kỳ đang mở, kỳ cũ trước. Phần còn lại chờ kỳ sau.'
      submitLabel='Lưu cách đối soát'
      pending={save.isPending}
      onSubmit={() => void submitFresh(form)}
      onClose={onClose}
    >
      <form.AppField name='mode'>
        {(field) => (
          <SettlementModeField
            value={field.state.value}
            onChange={field.handleChange}
            realtimeAvailable={!!treasury}
          />
        )}
      </form.AppField>
      <TreasurySection treasury={treasury} />
      <PlatformFeeLink tenantCode={automation.tenantCode} />
      <BrokerWallets automation={automation} tenantName={tenantName} />
    </FormDialog>
  );
}
