'use client';

import * as React from 'react';
import { useStore } from '@tanstack/react-form';
import { toast } from 'sonner';
import { z } from 'zod';
import { useAppForm } from '@/components/ui/tanstack-form';
import { ZCard, ZCardBody, ZCardHeader } from '@/components/zentrix/primitives';
import { useUpdateTenant } from '../../api/admin-queries';
import { useLatestTenantName } from '../../api/queries';
import type { TenantDto } from '../../api/types';
import { useEditConflict } from '../../hooks/use-edit-conflict';
import { WizardTextField } from '../wizard/wizard-fields';
import { nameSchema } from '../wizard/wizard-schemas';
import { EditConflictNotice } from './edit-conflict-notice';
import { FormActions } from './form-actions';

const schema = z.object({ name: nameSchema });

export function NameForm({ tenant }: { tenant: TenantDto }) {
  const update = useUpdateTenant(tenant.id);
  const latestName = useLatestTenantName(tenant.id);
  // Name the admin saw when editing began
  const [opened, setOpened] = React.useState(tenant.name);
  const form = useAppForm({
    defaultValues: { name: opened },
    validators: { onSubmit: schema },
    onSubmit: async ({ value }) => {
      const name = value.name.trim();
      try {
        // Somebody renamed it meanwhile: send nothing, the conflict notice shows up
        if ((await latestName()) !== opened) return;
        await update.mutateAsync({ name });
        toast.success('Đã đổi tên sàn');
        load(name);
      } catch (err) {
        toast.error(err instanceof Error ? err.message : 'Không đổi được tên sàn');
      }
    }
  });
  const load = (name: string) => {
    setOpened(name);
    form.reset({ name });
  };
  const { values, isSubmitting: busy } = useStore(form.store, (s) => s);
  const dirty = values.name.trim() !== opened;
  const conflicted = useEditConflict({
    changedCount: tenant.name === opened ? 0 : 1,
    dirty,
    busy,
    load: () => load(tenant.name)
  });

  return (
    <ZCard aria-label='Đổi tên sàn'>
      <ZCardHeader title='Đổi tên sàn' subtitle='Tên hiển thị cho đại lý và trader' />
      <ZCardBody>
        <form.AppForm>
          <form.Form className='flex flex-col'>
            {conflicted && (
              <EditConflictNotice
                items={[{ label: 'Tên sàn', value: tenant.name }]}
                onLoadServer={() => load(tenant.name)}
                onKeepMine={() => setOpened(tenant.name)}
              />
            )}
            <form.AppField name='name'>{() => <WizardTextField label='Tên sàn' />}</form.AppField>
            <FormActions
              dirty={dirty}
              busy={busy}
              blocked={conflicted}
              onReset={() => load(tenant.name)}
            />
          </form.Form>
        </form.AppForm>
      </ZCardBody>
    </ZCard>
  );
}
