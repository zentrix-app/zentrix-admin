'use client';

import { useStore } from '@tanstack/react-form';
import { toast } from 'sonner';
import { Icons } from '@/components/icons';
import { useAppForm } from '@/components/ui/tanstack-form';
import { ZButton, ZPill, ZSegmented } from '@/components/zentrix/primitives';
import { LABEL_CLASS } from './field-styles';
import { StepCard } from './step-card';
import { WebhookPanel } from './webhook-panel';
import { useWizard } from './wizard-context';
import { WIZARD_STEP_META, WizardStep } from './wizard-config';
import { WizardSelectField } from './wizard-fields';
import { WizardFooter } from './wizard-footer';
import { PULL_TIME_OPTIONS, SAMPLE_STATEMENT_DAY, STATEMENT_FORMAT_OPTIONS } from './wizard-sample';
import { StatementSource, tradeDataSchema } from './wizard-schemas';

const SOURCE_OPTIONS = [
  { value: StatementSource.API, label: 'Zentrix tự kéo (API)' },
  { value: StatementSource.UPLOAD, label: 'Sàn tải lên' }
];

export function StepTradeData() {
  const { draft, code, patch, complete, saveDraft, goTo } = useWizard();
  const form = useAppForm({
    defaultValues: draft.tradeData,
    validators: { onSubmit: tradeDataSchema },
    onSubmit: ({ value }) => complete({ tradeData: value })
  });
  const isPulled = useStore(form.store, (s) => s.values.source === StatementSource.API);

  const testPull = () => {
    patch({ statementTested: true, tradeData: form.state.values });
    toast.success(`Kéo thử ngày ${SAMPLE_STATEMENT_DAY}: 0 lệnh (sàn test)`, {
      description: 'Kết quả mô phỏng cho bản mẫu.'
    });
  };

  return (
    <form.AppForm>
      <form.Form className='flex flex-col'>
        <StepCard
          title={WIZARD_STEP_META[WizardStep.TRADE_DATA].title}
          description='Hai nguồn bổ sung cho nhau: webhook cho tốc độ, sao kê để đối chiếu.'
        >
          <div className='grid grid-cols-[repeat(auto-fit,minmax(300px,1fr))] gap-4'>
            <WebhookPanel code={code} />
            <div className='border-z-line flex flex-col gap-3.5 rounded-[16px] border p-[18px]'>
              <div className='flex items-center justify-between gap-2'>
                <b>Sao kê hằng ngày</b>
                <ZPill tone={draft.statementTested ? 'up' : 'neu'} dot={draft.statementTested}>
                  {draft.statementTested ? `Đã kéo thử ${SAMPLE_STATEMENT_DAY}` : 'Chưa chạy'}
                </ZPill>
              </div>
              <p className='text-z-muted m-0 text-[11px]'>
                Đối chiếu cuối ngày. Lệnh thiếu trong webhook sẽ được bù từ sao kê.
              </p>
              <form.AppField name='source'>
                {(field) => (
                  <div>
                    <span className={LABEL_CLASS}>Cách nhận</span>
                    <ZSegmented
                      ariaLabel='Cách nhận sao kê'
                      value={field.state.value}
                      onValueChange={field.handleChange}
                      options={SOURCE_OPTIONS}
                    />
                  </div>
                )}
              </form.AppField>
              <div className='grid grid-cols-1 gap-3'>
                {isPulled && (
                  <form.AppField name='pullTime'>
                    {() => <WizardSelectField label='Giờ kéo' options={PULL_TIME_OPTIONS} />}
                  </form.AppField>
                )}
                <form.AppField name='format'>
                  {() => <WizardSelectField label='Định dạng' options={STATEMENT_FORMAT_OPTIONS} />}
                </form.AppField>
              </div>
              <ZButton className='self-start' onClick={testPull}>
                <Icons.zDownload size={14} /> Kéo thử ngày {SAMPLE_STATEMENT_DAY}
              </ZButton>
            </div>
          </div>
          <WizardFooter
            onBack={() => {
              patch({ tradeData: form.state.values });
              goTo(WizardStep.SSO);
            }}
            onSaveDraft={() => saveDraft({ tradeData: form.state.values })}
            nextLabel={WIZARD_STEP_META[WizardStep.F0].nextLabel}
          />
        </StepCard>
      </form.Form>
    </form.AppForm>
  );
}
