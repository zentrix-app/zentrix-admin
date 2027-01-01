import * as React from 'react';
import { useStore } from '@tanstack/react-form';
import { toast } from 'sonner';
import { revalidateLogic, useAppForm } from '@/components/ui/tanstack-form';
import { apiErrorMessage } from '@/lib/api-error';
import { isConflict } from '@/lib/services/base.service';
import { useLatestConnection, useUpdateTenant } from '../api/admin-queries';
import {
  hasChanges,
  secretRequired,
  ssoChanges,
  type TenantConnectionDto
} from '../api/connection';
import { changedFields, rebaseSso, SSO_FIELDS, ssoFormValues } from '../api/edit-baseline';
import { ssoEditSchemaFor } from '../components/form/schemas';
import { useEditConflict } from './use-edit-conflict';

export function useSsoEdit(
  tenantId: string,
  server: TenantConnectionDto,
  onSaved: (saved: TenantConnectionDto) => void
) {
  // What the admin saw when editing began; changes are measured against this, not live data
  const [opened, setOpened] = React.useState(server);
  const [refusedIssuer, setRefusedIssuer] = React.useState<string | null>(null);
  const update = useUpdateTenant(tenantId);
  const latest = useLatestConnection(tenantId);
  const form = useAppForm({
    defaultValues: ssoFormValues(opened),
    validationLogic: revalidateLogic(),
    validators: { onDynamic: ssoEditSchemaFor(opened) },
    onSubmit: async ({ value }) => {
      const changes = ssoChanges(opened, value);
      try {
        // Somebody saved meanwhile: send nothing, the conflict notice shows up
        if (changedFields(opened, await latest.fetch(), SSO_FIELDS).length > 0) return;
        await update.mutateAsync(changes);
        toast.success('Đã lưu cấu hình SSO');
        const saved = latest.cached() ?? opened;
        load(saved);
        onSaved(saved);
      } catch (err) {
        if (isConflict(err) && changes.sso_issuer !== undefined) {
          setRefusedIssuer(value.issuer);
          return;
        }
        toast.error(apiErrorMessage(err, 'Không lưu được cấu hình SSO'));
      }
    }
  });
  const load = (next: TenantConnectionDto) => {
    setOpened(next);
    form.reset(ssoFormValues(next));
  };
  const keepMine = () => {
    const next = rebaseSso(form.state.values, opened, server);
    setOpened(server);
    form.setFieldValue('issuer', next.issuer);
    form.setFieldValue('clientId', next.clientId);
    form.setFieldValue('clientSecret', next.clientSecret);
    form.setFieldValue('noSecret', next.noSecret);
  };

  const { values, isSubmitting: busy } = useStore(form.store, (s) => s);
  const changed = changedFields(opened, server, SSO_FIELDS);
  const dirty = hasChanges(ssoChanges(opened, values));
  const loadServer = () => load(server);
  const conflicted = useEditConflict({
    changedCount: changed.length,
    dirty,
    busy,
    load: loadServer
  });
  return {
    form,
    opened,
    issuerRefused: refusedIssuer === values.issuer,
    needsSecret: secretRequired(opened, values),
    noSecret: values.noSecret,
    changed,
    dirty,
    busy,
    conflicted,
    loadServer,
    keepMine
  };
}
