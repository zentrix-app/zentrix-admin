import { ZKv } from '@/components/zentrix/primitives';
import { formatDecimal, subtractDecimal } from '@/lib/decimal';

interface FeeSplitProps {
  // What the broker pays
  grossUsd: string;
  feeUsd: string;
  feeLabel: string;
  restLabel?: string;
  note?: string;
}

// The platform fee of an amount and what is left for the members
export function FeeSplit(props: FeeSplitProps) {
  const { grossUsd, feeUsd, feeLabel, restLabel = 'Còn lại chia cho thành viên', note } = props;
  return (
    <>
      <ZKv label={feeLabel} value={formatDecimal(feeUsd)} />
      <ZKv label={restLabel} value={formatDecimal(subtractDecimal(grossUsd, feeUsd))} />
      {note && <p className='text-z-muted m-0 mb-2 text-[11px]'>{note}</p>}
    </>
  );
}
