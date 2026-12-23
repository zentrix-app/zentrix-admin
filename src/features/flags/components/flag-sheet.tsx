'use client';

import * as React from 'react';
import { toast } from 'sonner';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle
} from '@/components/ui/sheet';
import { ZConfirm } from '@/components/zentrix/z-confirm';
import { ZSwitch } from '@/components/zentrix/z-switch';
import { useRetained } from '@/features/usage/hooks/use-retained';
import { apiErrorMessage } from '@/lib/api-error';
import { useSetFlag } from '../api/queries';
import type { FeatureFlagDto } from '../api/types';
import { flagImpact } from '../constants';
import { FlagTenantList } from './flag-tenant-list';

interface FlagSheetProps {
  flag: FeatureFlagDto | null;
  canEdit: boolean;
  onClose: () => void;
}

export function FlagSheet({ flag: current, canEdit, onClose }: FlagSheetProps) {
  const flag = useRetained(current);
  const setFlag = useSetFlag();
  // Target value waiting for confirmation
  const [asking, setAsking] = React.useState<boolean | null>(null);

  const confirm = async () => {
    if (!flag || asking === null) return;
    try {
      await setFlag.mutateAsync({ key: flag.key, enabled: asking });
      toast.success(asking ? `Đã bật ${flag.name}` : `Đã tắt ${flag.name}`);
      setAsking(null);
    } catch (err) {
      toast.error(apiErrorMessage(err, `Chưa đổi được ${flag.name}`));
    }
  };

  return (
    <Sheet open={!!current} onOpenChange={(open) => !open && onClose()}>
      <SheetContent className='bg-z-surface border-z-line text-z-fg w-full gap-5 overflow-y-auto sm:max-w-lg'>
        {flag && (
          <>
            <SheetHeader className='gap-1 pt-0 pr-8'>
              <SheetTitle className='text-z-fg text-[16px] font-semibold'>{flag.name}</SheetTitle>
              <SheetDescription className='text-z-muted text-[13px]'>
                {flag.description}
              </SheetDescription>
            </SheetHeader>
            <section className='border-z-line flex items-start justify-between gap-4 rounded-xl border px-3.5 py-3'>
              <div>
                <label htmlFor='flag-global' className='text-[13px] font-semibold'>
                  Bật toàn hệ thống
                </label>
                <p className='text-z-muted m-0 text-[12px]'>
                  Tắt ở đây là tắt cho mọi sàn. Muốn thử với một sàn, hãy bật toàn hệ thống rồi tắt
                  riêng các sàn còn lại.
                </p>
              </div>
              <ZSwitch
                id='flag-global'
                checked={flag.enabled}
                disabled={!canEdit}
                onCheckedChange={setAsking}
              />
            </section>
            <section>
              <h3 className='mb-2 text-[13px] font-semibold'>Theo từng sàn</h3>
              <FlagTenantList flag={flag} canEdit={canEdit} />
            </section>
            {!canEdit && (
              <p className='text-z-muted m-0 text-[12px]'>
                Chỉ quản trị cấp cao đổi được cờ tính năng.
              </p>
            )}
            {asking !== null && (
              <ZConfirm
                open
                onOpenChange={(open) => !open && setAsking(null)}
                title={asking ? `Bật ${flag.name}?` : `Tắt ${flag.name}?`}
                description={flagImpact(flag.key, asking)}
                confirmLabel={asking ? 'Bật' : 'Tắt'}
                pending={setFlag.isPending}
                onConfirm={() => void confirm()}
              />
            )}
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
