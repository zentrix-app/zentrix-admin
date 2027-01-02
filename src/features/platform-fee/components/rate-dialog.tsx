'use client';

import { toast } from 'sonner';
import { ZButton } from '@/components/zentrix/primitives';
import { useAppForm } from '@/components/ui/tanstack-form';
import { FormDialog } from '@/components/zentrix/form-dialog';
import { ZTextField } from '@/components/zentrix/z-text-field';
import { submitFresh } from '@/lib/form-submit';
import { useSetFeeRate } from '../api/queries';
import { DEFAULT_SYMBOL, type FeeRatesDto } from '../api/types';
import { symbolLabel } from '../constants';
import { platformFeeErrorText } from '../lib/error-text';
import { effectiveRate, RateSource, rateText, symbolsEatenUp } from '../lib/rates';
import { feeRateSchema, isRate, normalSymbol, toFeeBody } from '../lib/schema';
import { InvoiceShareNote } from './invoice-share-note';
import { EatenUpNote, RateChange } from './rate-change';

const SUGGESTION_COUNT = 8;

interface RateDialogProps {
  tenantId: string;
  tenantName: string;
  rates: FeeRatesDto;
  // The symbol being edited; absent to add one
  symbol?: string;
  onClose: () => void;
}

export function RateDialog({ tenantId, tenantName, rates, symbol, onClose }: RateDialogProps) {
  const save = useSetFeeRate();
  const form = useAppForm({
    defaultValues: {
      symbol: symbol ?? '',
      rate: (symbol && rates.current.get(symbol)?.usdPerLot) || ''
    },
    validators: { onSubmit: feeRateSchema(rates.current, symbol) },
    onSubmit: async ({ value }) => {
      const body = toFeeBody(value);
      try {
        await save.mutateAsync({ tenantId, body });
        const saved = rateText({ source: RateSource.OWN, usdPerLot: body.usd_per_lot });
        toast.success(`${tenantName}, ${symbolLabel(body.symbol)}: ${saved}`);
        onClose();
      } catch (err) {
        toast.error(platformFeeErrorText(err, 'Chưa lưu được mức phí'));
      }
    }
  });
  const suggestions = rates.traded
    .filter((t) => !rates.current.has(t.symbol))
    .slice(0, SUGGESTION_COUNT);

  return (
    <FormDialog
      title={symbol ? `Phí ${symbolLabel(symbol)}` : 'Thêm mức phí cho symbol'}
      description={
        symbol === DEFAULT_SYMBOL
          ? `Áp dụng cho mọi symbol của ${tenantName} chưa có mức riêng.`
          : `Mức riêng tại ${tenantName}, thay cho mức mặc định. Nhập 0 để miễn phí symbol này.`
      }
      submitLabel='Lưu mức phí'
      pending={save.isPending}
      onSubmit={() => void submitFresh(form)}
      onClose={onClose}
    >
      {!symbol && (
        <form.AppField name='symbol'>
          {(field) => (
            <div>
              <ZTextField
                id='fee-symbol'
                label='Symbol'
                hint='Đúng tên sàn gửi, không phân biệt hoa thường. XAUUSD và XAUUSDm là hai symbol'
                spellCheck={false}
                autoCapitalize='characters'
                value={field.state.value}
                onValueChange={field.handleChange}
                errors={field.state.meta.errors}
              />
              {suggestions.length > 0 && (
                <div
                  role='group'
                  aria-label='Symbol đã giao dịch 30 ngày qua, chưa có mức riêng'
                  className='mt-2 flex flex-wrap gap-2'
                >
                  {suggestions.map((s) => (
                    <ZButton
                      key={s.symbol}
                      size='sm'
                      aria-pressed={normalSymbol(field.state.value) === s.symbol}
                      className='aria-pressed:border-z-primary'
                      onClick={() => field.handleChange(s.symbol)}
                    >
                      {s.symbol}
                    </ZButton>
                  ))}
                </div>
              )}
            </div>
          )}
        </form.AppField>
      )}
      <form.AppField name='rate'>
        {(field) => (
          <ZTextField
            id='fee-rate'
            inputMode='decimal'
            label='Phí mới (USD/lot)'
            value={field.state.value}
            onValueChange={field.handleChange}
            errors={field.state.meta.errors}
          />
        )}
      </form.AppField>
      <InvoiceShareNote tenantId={tenantId} />
      <form.Subscribe selector={(state) => state.values}>
        {(values) => {
          const name = normalSymbol(values.symbol);
          if (!name) return null;
          const next = isRate(values.rate) ? toFeeBody(values).usd_per_lot : undefined;
          return (
            <>
              <RateChange
                before={effectiveRate(rates.current, name)}
                after={next === undefined ? undefined : { source: RateSource.OWN, usdPerLot: next }}
              />
              {next !== undefined && <EatenUpNote symbols={symbolsEatenUp(rates, name, next)} />}
            </>
          );
        }}
      </form.Subscribe>
    </FormDialog>
  );
}
