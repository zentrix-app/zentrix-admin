'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { SAMPLE_SUFFIX } from '../../constants';
import { tenantWizardHref } from '../../routes';
import { tenantDomain } from '../../utils/format';
import { WIZARD_STEPS, WizardStep } from './wizard-config';
import { EMPTY_DRAFT, FALLBACK_CODE, FALLBACK_NAME } from './wizard-sample';
import type { WizardDraft } from './wizard-schemas';

export interface WizardPrefill {
  name: string;
  code: string;
  setupStep: number;
}

interface WizardContextValue {
  step: WizardStep;
  draft: WizardDraft;
  completed: ReadonlySet<WizardStep>;
  opened: boolean;
  // HH:mm of the last manual draft save in this session
  savedAt: string | null;
  name: string;
  code: string;
  domain: string;
  // Backend broker code for partner hints; undefined until a code is known
  brokerCode?: string;
  patch: (values: Partial<WizardDraft>) => void;
  complete: (values: Partial<WizardDraft>) => void;
  goTo: (step: WizardStep) => void;
  stepHref: (step: WizardStep) => string;
  saveDraft: (values: Partial<WizardDraft>) => void;
  reset: () => void;
}

const pad2 = (n: number) => String(n).padStart(2, '0');
const clockTime = (d: Date) => `${pad2(d.getHours())}:${pad2(d.getMinutes())}`;

const WizardContext = React.createContext<WizardContextValue | null>(null);

function initialDraft(prefill?: WizardPrefill): WizardDraft {
  if (!prefill) return EMPTY_DRAFT;
  return { ...EMPTY_DRAFT, info: { ...EMPTY_DRAFT.info, name: prefill.name, code: prefill.code } };
}

function initialCompleted(prefill?: WizardPrefill): Set<WizardStep> {
  return new Set(prefill ? WIZARD_STEPS.filter((s) => s < prefill.setupStep) : []);
}

interface WizardProviderProps {
  step: WizardStep;
  prefill?: WizardPrefill;
  // Broker code of an existing tenant; a new tenant falls back to its typed code
  brokerCode?: string;
  children: React.ReactNode;
}

export function WizardProvider({ step, prefill, brokerCode, children }: WizardProviderProps) {
  const router = useRouter();
  const [draft, setDraft] = React.useState(() => initialDraft(prefill));
  const [completed, setCompleted] = React.useState(() => initialCompleted(prefill));
  const [opened, setOpened] = React.useState(false);
  const [savedAt, setSavedAt] = React.useState<string | null>(null);

  const value = React.useMemo<WizardContextValue>(() => {
    const code = draft.info.code || FALLBACK_CODE;
    const stepHref = (target: WizardStep) => tenantWizardHref(target, prefill?.code);
    const goTo = (target: WizardStep) => router.push(stepHref(target));
    const patch = (values: Partial<WizardDraft>) => setDraft((d) => ({ ...d, ...values }));
    return {
      step,
      draft,
      completed,
      opened,
      savedAt,
      code,
      name: draft.info.name || FALLBACK_NAME,
      domain: tenantDomain(code),
      brokerCode: brokerCode ?? (draft.info.code || undefined),
      patch,
      goTo,
      stepHref,
      complete: (values) => {
        patch(values);
        setCompleted((prev) => new Set(prev).add(step));
        if (step === WizardStep.OPEN) setOpened(true);
        else goTo(step + 1);
      },
      saveDraft: (values) => {
        patch(values);
        setSavedAt(clockTime(new Date()));
        toast.success('Đã lưu nháp trong phiên này', { description: SAMPLE_SUFFIX });
      },
      reset: () => {
        setDraft(EMPTY_DRAFT);
        setCompleted(new Set());
        setOpened(false);
        setSavedAt(null);
        router.push(tenantWizardHref(WizardStep.INFO));
      }
    };
  }, [step, draft, completed, opened, savedAt, prefill?.code, brokerCode, router]);

  return <WizardContext.Provider value={value}>{children}</WizardContext.Provider>;
}

export function useWizard(): WizardContextValue {
  const ctx = React.useContext(WizardContext);
  if (!ctx) throw new Error('useWizard must be used inside WizardProvider');
  return ctx;
}
