'use client';

import * as React from 'react';
import { toast } from 'sonner';
import { ZPill } from '@/components/zentrix/primitives';
import { ZConfirm } from '@/components/zentrix/z-confirm';
import { ZSwitch } from '@/components/zentrix/z-switch';
import { apiErrorMessage } from '@/lib/api-error';
import { useSetEmailEnabled } from '../api/queries';
import type { EmailTemplateDto } from '../api/types';

export function EnabledToggle({ template }: { template: EmailTemplateDto }) {
  const setEnabled = useSetEmailEnabled();
  const [asking, setAsking] = React.useState(false);
  if (template.required) return <ZPill>Luôn gửi</ZPill>;

  const apply = async (enabled: boolean) => {
    try {
      await setEnabled.mutateAsync({ key: template.key, enabled });
      toast.success(enabled ? `Đã bật “${template.name}”` : `Đã tắt “${template.name}”`);
      setAsking(false);
    } catch (err) {
      toast.error(apiErrorMessage(err, 'Chưa đổi được'));
    }
  };

  return (
    <>
      <ZSwitch
        aria-label={`Gửi ${template.name}`}
        checked={template.enabled}
        disabled={setEnabled.isPending}
        onCheckedChange={(on) => (on ? void apply(true) : setAsking(true))}
      />
      <ZConfirm
        open={asking}
        onOpenChange={setAsking}
        title={`Tắt “${template.name}”?`}
        description='Thành viên sẽ không nhận email này nữa. Thông báo trong ứng dụng vẫn hiện như cũ.'
        confirmLabel='Tắt'
        pending={setEnabled.isPending}
        onConfirm={() => void apply(false)}
      />
    </>
  );
}
