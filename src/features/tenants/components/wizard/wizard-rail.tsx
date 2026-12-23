'use client';

import { Icons } from '@/components/icons';
import { ZCard } from '@/components/zentrix/primitives';
import { cn } from '@/lib/utils';
import { useWizard } from './wizard-context';
import { WIZARD_STEP_META, WIZARD_STEPS, type WizardStep } from './wizard-config';

enum StepState {
  DONE = 'done',
  CURRENT = 'current',
  TODO = 'todo'
}

// Canvas `.wiz .n` per state
const NUMBER_CLASS: Record<StepState, string> = {
  [StepState.DONE]: 'bg-z-up border-z-up text-z-on-primary',
  [StepState.CURRENT]: 'border-z-primary text-z-primary-text bg-z-surface',
  [StepState.TODO]: 'border-z-line2 text-z-muted'
};

const STATE_LABEL: Record<StepState, string> = {
  [StepState.DONE]: 'Đã xong',
  [StepState.CURRENT]: 'Đang làm',
  [StepState.TODO]: 'Chưa làm'
};

function stateOf(step: WizardStep, current: WizardStep): StepState {
  if (step === current) return StepState.CURRENT;
  return step < current ? StepState.DONE : StepState.TODO;
}

export function WizardRail() {
  const { step: current } = useWizard();
  return (
    <ZCard className='p-3'>
      <ol className='m-0 flex list-none flex-col gap-1 p-0'>
        {WIZARD_STEPS.map((step) => {
          const state = stateOf(step, current);
          const meta = WIZARD_STEP_META[step];
          return (
            <li
              key={step}
              aria-current={state === StepState.CURRENT ? 'step' : undefined}
              className={cn(
                'flex items-start gap-3 rounded-[14px] p-3',
                state === StepState.CURRENT && 'bg-z-primary-soft'
              )}
            >
              <span
                className={cn(
                  'inline-flex size-7 shrink-0 items-center justify-center rounded-full border-2 text-[12px] font-bold',
                  NUMBER_CLASS[state]
                )}
              >
                {state === StepState.DONE ? <Icons.zCheck size={14} strokeWidth={2.4} /> : step}
              </span>
              <span className='min-w-0'>
                <span className='sr-only'>{STATE_LABEL[state]}: </span>
                <span className='block text-[13px] font-semibold'>{meta.title}</span>
                <span className='text-z-muted block text-[11px]'>{meta.hint}</span>
              </span>
            </li>
          );
        })}
      </ol>
    </ZCard>
  );
}
