'use client';

import * as React from 'react';
import dynamic from 'next/dynamic';
import { Icons } from '@/components/icons';
import { ZButton } from '@/components/zentrix/primitives';
import { Capability } from '@/features/team/capabilities';
import { useCurrentAdmin } from '@/features/team/hooks/use-current-admin';
import { cn } from '@/lib/utils';
import type { FeedbackTarget } from '../api/types';
import { EMPTY_DRAFT } from '../constants';

const FeedbackDialog = dynamic(() => import('./feedback-dialog').then((m) => m.FeedbackDialog));
const ElementPicker = dynamic(() => import('./element-picker').then((m) => m.ElementPicker));

const LABEL = 'Góp ý';

enum FeedbackStep {
  CLOSED = 'CLOSED',
  FORM = 'FORM',
  PICKING = 'PICKING'
}

// Floating button of every dashboard page, above the phone tab bar
export function FeedbackButton() {
  const { can } = useCurrentAdmin();
  const [step, setStep] = React.useState(FeedbackStep.CLOSED);
  const [target, setTarget] = React.useState<FeedbackTarget | null>(null);
  // In memory only, so the text never outlives the session
  const [draft, setDraft] = React.useState(EMPTY_DRAFT);
  const openForm = React.useCallback(() => setStep(FeedbackStep.FORM), []);

  if (!can(Capability.SEND_FEEDBACK)) return null;
  return (
    <>
      {/* Lets the end of the page scroll clear of the button */}
      <div aria-hidden='true' className='h-9 shrink-0' />
      <ZButton
        variant='primary'
        aria-label={LABEL}
        onClick={openForm}
        className={cn(
          'shadow-z-pop fixed right-6 bottom-6 z-30 max-[900px]:right-[calc(16px+env(safe-area-inset-right))] max-[900px]:bottom-[calc(72px+env(safe-area-inset-bottom))] max-[900px]:size-11 max-[900px]:px-0',
          step === FeedbackStep.PICKING && 'invisible'
        )}
      >
        <Icons.chat aria-hidden='true' />
        <span className='max-[900px]:hidden'>{LABEL}</span>
      </ZButton>
      {step === FeedbackStep.FORM && (
        <FeedbackDialog
          draft={draft}
          onDraftChange={setDraft}
          target={target}
          onPick={() => setStep(FeedbackStep.PICKING)}
          onClear={() => setTarget(null)}
          onClose={() => setStep(FeedbackStep.CLOSED)}
          onSent={() => {
            setDraft(EMPTY_DRAFT);
            setTarget(null);
            setStep(FeedbackStep.CLOSED);
          }}
        />
      )}
      {step === FeedbackStep.PICKING && (
        <ElementPicker
          onCancel={openForm}
          onPick={(picked) => {
            setTarget(picked);
            openForm();
          }}
        />
      )}
    </>
  );
}
