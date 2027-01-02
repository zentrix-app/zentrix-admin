'use client';

import { toast } from 'sonner';
import { ZConfirm } from '@/components/zentrix/z-confirm';
import { useRemoveFeeRate } from '../api/queries';
import { DEFAULT_SYMBOL, type FeeRatesDto } from '../api/types';
import { symbolLabel } from '../constants';
import { platformFeeErrorText } from '../lib/error-text';
import { effectiveRate, rateAfterRemoval } from '../lib/rates';
import { RateChange } from './rate-change';

interface RemoveRateDialogProps {
  tenantId: string;
  tenantName: string;
  rates: FeeRatesDto;
  symbol: string;
  onClose: () => void;
}

export function RemoveRateDialog(props: RemoveRateDialogProps) {
  const { tenantId, tenantName, rates, symbol, onClose } = props;
  const remove = useRemoveFeeRate();
  const isDefault = symbol === DEFAULT_SYMBOL;
  const name = symbolLabel(symbol);

  const confirm = async () => {
    try {
      await remove.mutateAsync({ tenantId, symbol });
      toast.success(`Đã bỏ mức phí ${name} của ${tenantName}`);
    } catch (err) {
      toast.error(platformFeeErrorText(err, 'Chưa bỏ được mức phí'));
    }
    onClose();
  };

  return (
    <ZConfirm
      open
      onOpenChange={(open) => !open && onClose()}
      title={isDefault ? `Bỏ mức mặc định của ${tenantName}?` : `Bỏ mức riêng của ${name}?`}
      description={
        isDefault
          ? 'Symbol chưa có mức riêng sẽ không còn bị thu phí. Symbol có mức riêng không đổi.'
          : 'Symbol dùng lại mức mặc định của sàn. Nếu muốn miễn phí symbol này, hãy sửa mức thành 0 thay vì bỏ.'
      }
      confirmLabel='Bỏ mức này'
      pending={remove.isPending}
      onConfirm={() => void confirm()}
    >
      <RateChange
        before={effectiveRate(rates.current, symbol)}
        after={rateAfterRemoval(rates.current, symbol)}
      />
    </ZConfirm>
  );
}
