'use client';

import { useStore } from '@tanstack/react-form';
import { toast } from 'sonner';
import { useAppForm } from '@/components/ui/tanstack-form';
import { ZSegmented } from '@/components/zentrix/primitives';
import { SAMPLE_SUFFIX } from '../../constants';
import { TenantBanner } from '../shared/tenant-banner';
import { FIELD_GRID_CLASS, LABEL_CLASS } from './field-styles';
import { OpenChecklist } from './open-checklist';
import { StepCard } from './step-card';
import { useWizard } from './wizard-context';
import { WIZARD_STEP_META, WizardStep } from './wizard-config';
import { WizardSwitchRow, WizardTextField } from './wizard-fields';
import { WizardFooter } from './wizard-footer';
import { OpenMode, openSchema } from './wizard-schemas';

const MODE_OPTIONS = [
  { value: OpenMode.NOW, label: 'Mở ngay' },
  { value: OpenMode.SCHEDULE, label: 'Hẹn giờ' }
];

export function StepOpen() {
  const { draft, name, patch, complete, saveDraft, goTo } = useWizard();
  const form = useAppForm({
    defaultValues: draft.open,
    validators: { onSubmit: openSchema },
    onSubmit: ({ value }) => {
      complete({ open: value });
      toast.success(
        value.mode === OpenMode.NOW ? `Đã mở ${name} cho đại lý` : `Đã hẹn giờ mở ${name}`,
        { description: SAMPLE_SUFFIX }
      );
    }
  });
  const isScheduled = useStore(form.store, (s) => s.values.mode === OpenMode.SCHEDULE);

  return (
    <form.AppForm>
      <form.Form className='flex flex-col'>
        <StepCard
          title={WIZARD_STEP_META[WizardStep.OPEN].title}
          description='Mọi kết nối đã chạy thử. Bước cuối là mở cho đại lý.'
        >
          <OpenChecklist />
          <div className={FIELD_GRID_CLASS}>
            <div className='flex flex-col gap-3'>
              <form.AppField name='mode'>
                {(field) => (
                  <div>
                    <span className={LABEL_CLASS}>Mở cho đại lý</span>
                    <ZSegmented
                      ariaLabel='Thời điểm mở'
                      value={field.state.value}
                      onValueChange={field.handleChange}
                      options={MODE_OPTIONS}
                    />
                  </div>
                )}
              </form.AppField>
              {isScheduled && (
                <form.AppField name='scheduledAt'>
                  {() => <WizardTextField label='Thời điểm mở' type='datetime-local' />}
                </form.AppField>
              )}
            </div>
            <div>
              <span className={LABEL_CLASS}>Sau khi mở</span>
              <form.AppField name='showOnPicker'>
                {() => <WizardSwitchRow label='Hiện sàn trên trang chọn sàn' className='py-1.5' />}
              </form.AppField>
              <form.AppField name='inviteF0'>
                {() => <WizardSwitchRow label='Gửi email mời F0' className='py-1.5' />}
              </form.AppField>
            </div>
          </div>
          <TenantBanner>
            Sàn đang ở chế độ thử. Sau khi mở, mọi lệnh đóng từ lúc đó được tính hoa hồng thật.
          </TenantBanner>
          <WizardFooter
            onBack={() => {
              patch({ open: form.state.values });
              goTo(WizardStep.F0);
            }}
            onSaveDraft={() => saveDraft({ open: form.state.values })}
            nextLabel={`Mở ${name}`}
          />
        </StepCard>
      </form.Form>
    </form.AppForm>
  );
}
