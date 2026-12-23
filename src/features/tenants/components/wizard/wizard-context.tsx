'use client';

import * as React from 'react';
import { WizardStep } from './wizard-config';
import { EMPTY_DRAFT, type WizardDraft } from './wizard-schemas';

interface WizardContextValue {
  step: WizardStep;
  draft: WizardDraft;
  created: boolean;
  goTo: (step: WizardStep) => void;
  // Stores the step's values and moves on
  save: (values: Partial<WizardDraft>, next: WizardStep) => void;
  finish: () => void;
  reset: () => void;
}

const WizardContext = React.createContext<WizardContextValue | null>(null);

// The draft holds a client secret, so it stays in memory and is dropped once the tenant exists
export function WizardProvider({ children }: { children: React.ReactNode }) {
  const [step, setStep] = React.useState(WizardStep.INFO);
  const [draft, setDraft] = React.useState(EMPTY_DRAFT);
  const [created, setCreated] = React.useState(false);

  const value = React.useMemo<WizardContextValue>(
    () => ({
      step,
      draft,
      created,
      goTo: setStep,
      save: (values, next) => {
        setDraft((d) => ({ ...d, ...values }));
        setStep(next);
      },
      finish: () => {
        setDraft((d) => ({ ...d, sso: EMPTY_DRAFT.sso }));
        setCreated(true);
      },
      reset: () => {
        setDraft(EMPTY_DRAFT);
        setStep(WizardStep.INFO);
        setCreated(false);
      }
    }),
    [step, draft, created]
  );

  return <WizardContext.Provider value={value}>{children}</WizardContext.Provider>;
}

export function useWizard(): WizardContextValue {
  const ctx = React.useContext(WizardContext);
  if (!ctx) throw new Error('useWizard must be used inside WizardProvider');
  return ctx;
}
