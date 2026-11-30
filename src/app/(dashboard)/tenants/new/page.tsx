import { tenantService } from '@/features/tenants/api/service';
import { TenantStatus } from '@/features/tenants/api/types';
import { TenantWizard } from '@/features/tenants/components/wizard/tenant-wizard';
import { parseWizardStep } from '@/features/tenants/components/wizard/wizard-config';
import type { WizardPrefill } from '@/features/tenants/components/wizard/wizard-context';
import { firstParam, WIZARD_CODE_PARAM, WIZARD_STEP_PARAM } from '@/features/tenants/routes';

interface NewTenantPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function NewTenantPage({ searchParams }: NewTenantPageProps) {
  const query = await searchParams;
  const step = parseWizardStep(firstParam(query[WIZARD_STEP_PARAM]));
  const code = firstParam(query[WIZARD_CODE_PARAM]);
  const tenant = code ? await tenantService.get(code) : null;
  // Resume a tenant that is still being set up
  const prefill: WizardPrefill | undefined =
    tenant?.status === TenantStatus.SETUP
      ? { name: tenant.name, code: tenant.code, setupStep: tenant.setupStep ?? 1 }
      : undefined;
  // Backend broker code for F0 partner hints; mock tenants map via brokerCode
  const brokerCode = tenant ? (tenant.brokerCode ?? tenant.code) : undefined;

  return <TenantWizard step={step} prefill={prefill} brokerCode={brokerCode} />;
}
