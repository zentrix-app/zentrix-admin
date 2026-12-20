'use client';

import Link from 'next/link';
import { Icons } from '@/components/icons';
import { ZBar, ZCard } from '@/components/zentrix/primitives';
import { cn } from '@/lib/utils';
import { ONBOARDING_STEP_COUNT } from '../../constants';
import { useWizard } from './wizard-context';
import { WIZARD_STEP_META, WIZARD_STEPS, WizardStep } from './wizard-config';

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

// Canvas `.wiz .s`
const ROW_CLASS = 'flex items-start gap-3 rounded-[14px] p-3';

export function WizardRail() {
  const { step, completed, domain, stepHref } = useWizard();

  const renderStep = (s: WizardStep) => {
    const state =
      s === step ? StepState.CURRENT : completed.has(s) ? StepState.DONE : StepState.TODO;
    const meta = WIZARD_STEP_META[s];
    const body = (
      <>
        <span
          className={cn(
            'inline-flex size-7 shrink-0 items-center justify-center rounded-full border-2 text-[12px] font-bold',
            NUMBER_CLASS[state]
          )}
        >
          {state === StepState.DONE ? <Icons.zCheck size={14} strokeWidth={2.4} /> : s}
        </span>
        <span className='min-w-0'>
          <span className='sr-only'>{STATE_LABEL[state]}: </span>
          <span className='block text-[13px] font-semibold'>{meta.title}</span>
          <span className='text-z-muted block text-[11px]'>{meta.hint(domain)}</span>
        </span>
      </>
    );
    return (
      <li key={s}>
        {state === StepState.TODO ? (
          <div className={ROW_CLASS}>{body}</div>
        ) : (
          <Link
            href={stepHref(s)}
            aria-current={state === StepState.CURRENT ? 'step' : undefined}
            className={cn(
              ROW_CLASS,
              'text-z-fg hover:text-z-fg',
              state === StepState.CURRENT ? 'bg-z-primary-soft' : 'hover:bg-z-hover'
            )}
          >
            {body}
          </Link>
        )}
      </li>
    );
  };

  return (
    <ZCard className='p-3'>
      <ol className='m-0 flex list-none flex-col gap-1 p-0'>{WIZARD_STEPS.map(renderStep)}</ol>
      <ZBar value={(completed.size / ONBOARDING_STEP_COUNT) * 100} className='mx-3 mt-3.5 mb-1.5' />
      <div className='text-z-muted px-3 pb-2 text-[11px]'>
        {completed.size}/{ONBOARDING_STEP_COUNT} bước xong
      </div>
    </ZCard>
  );
}
