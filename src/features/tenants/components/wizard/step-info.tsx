'use client';

import { useAppForm } from '@/components/ui/tanstack-form';
import { FIELD_GRID_CLASS } from './field-styles';
import { StepCard } from './step-card';
import { useWizard } from './wizard-context';
import { WIZARD_STEP_META, WizardStep } from './wizard-config';
import { WizardTextField } from './wizard-fields';
import { WizardFooter } from './wizard-footer';
import { infoSchema } from './wizard-schemas';

export function StepInfo() {
  const { draft, save } = useWizard();
  const form = useAppForm({
    defaultValues: draft.info,
    validators: { onSubmit: infoSchema },
    onSubmit: ({ value }) => save({ info: value }, WizardStep.SSO)
  });

  return (
    <form.AppForm>
      <form.Form className='flex flex-col'>
        <StepCard
          title={WIZARD_STEP_META[WizardStep.INFO].title}
          description='Tên sửa được sau này, mã sàn thì không.'
        >
          <div className={FIELD_GRID_CLASS}>
            <form.AppField name='name'>
              {() => <WizardTextField label='Tên sàn' placeholder='Sàn đối tác C' />}
            </form.AppField>
            <form.AppField name='code'>
              {() => (
                <WizardTextField
                  label='Mã sàn'
                  mono
                  autoComplete='off'
                  placeholder='san-c'
                  hint='Chữ thường, số, gạch ngang. Không đổi được sau khi tạo.'
                />
              )}
            </form.AppField>
          </div>
          <WizardFooter nextLabel={`Tiếp: ${WIZARD_STEP_META[WizardStep.SSO].title}`} />
        </StepCard>
      </form.Form>
    </form.AppForm>
  );
}
