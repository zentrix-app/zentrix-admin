import * as React from 'react';
import { useStore } from '@tanstack/react-form';
import { toast } from 'sonner';
import { revalidateLogic, useAppForm } from '@/components/ui/tanstack-form';
import { apiErrorMessage } from '@/lib/api-error';
import { useLatestConnection, useUpdateConnection } from '../api/admin-queries';
import {
  dataChanges,
  hasChanges,
  missingParts,
  tokenRequired,
  type DataFormValues,
  type TenantConnectionDto
} from '../api/connection';
import { changedFields, DATA_FIELDS, dataFormValues, rebaseData } from '../api/edit-baseline';
import { dataEditSchemaFor } from '../components/form/schemas';
import { CONNECTION_DELAY_NOTE } from '../constants';
import { useEditConflict } from './use-edit-conflict';

export function useDataEdit(
  tenantId: string,
  server: TenantConnectionDto,
  confirmMissing: boolean
) {
  // What the admin saw when editing began; changes are measured against this, not live data
  const [opened, setOpened] = React.useState(server);
  // Values waiting for the admin to accept that some parts stay unset
  const [pending, setPending] = React.useState<DataFormValues | null>(null);
  const [saving, setSaving] = React.useState(false);
  const update = useUpdateConnection(tenantId);
  const latest = useLatestConnection(tenantId);
  // The webhook secret is edited elsewhere, so it always comes from the server
  const current = { ...opened, hasWebhookSecret: server.hasWebhookSecret };

  const save = async (value: DataFormValues) => {
    setSaving(true);
    try {
      // Somebody saved meanwhile: send nothing, the conflict notice shows up
      if (changedFields(opened, await latest.fetch(), DATA_FIELDS).length > 0) {
        setPending(null);
        return;
      }
      await update.mutateAsync(dataChanges(opened, value));
      toast.success('Đã lưu kết nối dữ liệu', { description: CONNECTION_DELAY_NOTE });
      load(latest.cached() ?? opened);
      setPending(null);
    } catch (err) {
      toast.error(apiErrorMessage(err, 'Không lưu được kết nối dữ liệu'));
    } finally {
      setSaving(false);
    }
  };
  const form = useAppForm({
    defaultValues: dataFormValues(opened),
    validationLogic: revalidateLogic(),
    validators: { onDynamic: dataEditSchemaFor(opened) },
    onSubmit: async ({ value }) => {
      if (confirmMissing && missingParts(current, value).length > 0) setPending(value);
      else await save(value);
    }
  });
  const load = (next: TenantConnectionDto) => {
    setOpened(next);
    form.reset(dataFormValues(next));
  };
  const keepMine = () => {
    const next = rebaseData(form.state.values, opened, server);
    setOpened(server);
    form.setFieldValue('statementToken', next.statementToken);
    form.setFieldValue('noToken', next.noToken);
    form.setFieldValue('enabled', next.enabled);
  };

  const { values, isSubmitting } = useStore(form.store, (s) => s);
  const busy = saving || isSubmitting;
  const changed = changedFields(opened, server, DATA_FIELDS);
  const dirty = hasChanges(dataChanges(opened, values));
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
    values,
    needsToken: tokenRequired(opened, values),
    pendingParts: pending && missingParts(current, pending),
    confirmPending: () => pending && save(pending),
    cancelPending: () => setPending(null),
    changed,
    dirty,
    busy,
    conflicted,
    loadServer,
    keepMine
  };
}
